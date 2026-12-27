import { createRequire as __createRequire } from 'node:module'; import { fileURLToPath as __fileURLToPath } from 'node:url'; const require = __createRequire(import.meta.url); const __filename = __fileURLToPath(import.meta.url); const __dirname = __fileURLToPath(new URL('.', import.meta.url));
import {
  AuthForm
} from "./chunk-OZWZYZCR.js";
import {
  shareLinks
} from "./chunk-CPNVH4WD.js";
import {
  Chips,
  Field,
  Input
} from "./chunk-WXZQNID4.js";
import {
  BellRing,
  Button,
  CalendarPlus,
  Check,
  Clock,
  Dialog,
  DialogContent,
  DialogTrigger,
  Link,
  LoaderCircle,
  Mail,
  MessageCircle,
  Rich,
  __toESM,
  api,
  canRemind,
  cn,
  formatDate,
  needsHomeScreen,
  require_jsx_runtime,
  require_react,
  toast,
  turnOnReminders,
  useAccount,
  useLocale,
  useLocation,
  useSearchParams,
  useSite,
  useT
} from "./chunk-IBUHTQPL.js";

// apps/web/dist/server/assets/schedule-DQ2SijcV.js
var import_react = __toESM(require_react(), 1);
var import_jsx_runtime = __toESM(require_jsx_runtime(), 1), EMOJI = {
  diwali: "\u{1F386}",
  holi: "\u{1F3A8}",
  "eid-ul-fitr": "\u{1F319}",
  "eid-ul-adha": "\u{1F319}",
  ramadan: "\u{1F319}",
  christmas: "\u{1F384}",
  "new-year": "\u{1F389}",
  birthday: "\u{1F382}",
  "raksha-bandhan": "\u{1F9E1}",
  "valentines-day": "\u2764\uFE0F",
  "independence-day-india": "\u{1F1EE}\u{1F1F3}",
  "republic-day-india": "\u{1F1EE}\u{1F1F3}",
  "get-well-soon": "\u{1F490}",
  "good-morning": "\u2600\uFE0F",
  "good-night": "\u{1F319}",
  onam: "\u{1F33C}",
  pongal: "\u{1F33E}",
  "thank-you": "\u{1F64F}",
  "miss-you": "\u{1F49B}",
  "i-love-you": "\u2764\uFE0F",
  farewell: "\u{1F44B}",
  "safe-journey": "\u{1F9F3}"
}, QUIET = [
  "muharram",
  "good-friday",
  "all-saints-day",
  "human-rights-day",
  "paryushan",
  "sorry",
  "condolence"
];
function shareText(g, t) {
  let heading = QUIET.includes(g.festival) ? g.title : `${/[!.?।]$/.test(g.title) ? g.title : `${g.title}!`} ${EMOJI[g.festival] ?? "\u2728"}`;
  return {
    title: g.title,
    before: `${heading}

${t("share.ready")}

${t("share.open")}`,
    after: t("share.invite"),
    url: g.url
  };
}
var countShare = (token, channel) => {
  api(`/greetings/${token}/share`, {
    body: { channel },
    keepalive: !0
  }).catch(() => {
  });
}, zone = () => Intl.DateTimeFormat().resolvedOptions().timeZone, pad = (n) => String(n).padStart(2, "0"), localDate = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
function onClock(iso, timeZone) {
  let p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit"
  }).formatToParts(new Date(iso)).map((x) => [x.type, x.value]));
  return {
    date: `${p.year}-${p.month}-${p.day}`,
    time: `${p.hour}:${p.minute}`
  };
}
var HOME_SCREEN = "On iPhone and iPad, open this site in Safari, tap Share, then \u201CAdd to Home Screen\u201D. Open it from there, sign in and turn on reminders on your account page.", test = (t) => api("/me/devices/test", { method: "POST" }).then((r) => r.reached ? toast.success(t("Sent. It should pop up in a moment. If it does not, allow notifications for your browser in the phone settings.")) : toast.error(t("It did not reach any device. Turn on reminders again.")), (e) => toast.error(e.message));
function whenText(iso, timeZone, lang) {
  let time = new Intl.DateTimeFormat("en-IN", {
    timeZone,
    timeStyle: "short",
    hour12: !0
  }).format(new Date(iso));
  return `${formatDate(onClock(iso, timeZone).date, "full", lang)}, ${time}${timeZone === zone() ? "" : ` (${timeZone.replaceAll("_", " ")})`}`;
}
function WhenFields({ value, onChange, errors, special }) {
  let t = useT(), { lang } = useLocale();
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [special && special.date !== value.date && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
    type: "button",
    className: "link mb-3",
    onClick: () => onChange({
      ...value,
      date: special.date
    }),
    children: [
      special.name,
      ": ",
      formatDate(special.date, "medium", lang)
    ]
  }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
    className: "grid grid-cols-2 gap-3",
    children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
      label: t("Date"),
      error: errors.date,
      children: (p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
        ...p,
        type: "date",
        className: "px-3",
        min: localDate(/* @__PURE__ */ new Date()),
        value: value.date,
        onChange: (e) => onChange({
          ...value,
          date: e.target.value
        })
      })
    }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
      label: t("Time"),
      error: errors.time,
      children: (p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
        ...p,
        type: "time",
        className: "px-3",
        value: value.time,
        onChange: (e) => onChange({
          ...value,
          time: e.target.value
        })
      })
    })]
  })] });
}
function ScheduleBox({ g }) {
  let t = useT(), [open, setOpen] = (0, import_react.useState)(!1), { user, setUser } = useAccount(), id = (0, import_react.useId)();
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
    className: "rounded-2xl border border-line",
    children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
      type: "button",
      "aria-expanded": open,
      "aria-controls": id,
      onClick: () => setOpen(!open),
      className: "flex min-h-13 w-full items-center gap-3 rounded-2xl px-4 text-start font-semibold hover:text-accent",
      children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "size-5 shrink-0" }), t("Schedule for later")]
    }), open && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
      id,
      className: "border-t border-line p-4",
      children: user ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScheduleForm, { g }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
        className: "mb-5",
        children: t("Create a free account, so that we know whom to remind. Sending the wish now never needs one, and your card is kept.")
      }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthForm, {
        startFresh: !0,
        onDone: setUser,
        next: `/g/${g.token}#share`
      })] })
    })]
  });
}
function ScheduleForm({ g }) {
  let t = useT(), site = useSite(), { user, setUser } = useAccount(), [when, setWhen] = (0, import_react.useState)(() => ({
    date: localDate(new Date(Date.now() + 864e5)),
    time: "09:00"
  })), [channel, setChannel] = (0, import_react.useState)("REMINDER"), [email, setEmail] = (0, import_react.useState)(""), [special, setSpecial] = (0, import_react.useState)(null), [errors, setErrors] = (0, import_react.useState)({}), [busy, setBusy] = (0, import_react.useState)(!1), [done, setDone] = (0, import_react.useState)(null);
  (0, import_react.useEffect)(() => {
    api(`/festivals/${g.festival}`).then((f) => {
      f.next && f.next.date > localDate(/* @__PURE__ */ new Date()) && setSpecial({
        name: f.name,
        date: f.next.date
      });
    }, () => {
    });
  }, [g.festival]);
  let submit = async () => {
    setBusy(!0), setErrors({});
    try {
      let reminding = channel === "REMINDER" && site.pushKey ? turnOnReminders(site.pushKey) : "failed", item = await api("/me/schedules", { body: {
        token: g.token,
        channel,
        ...when,
        timezone: zone(),
        ...channel === "EMAIL" ? { email } : {}
      } });
      setDone({
        item,
        device: await reminding
      });
    } catch (e) {
      let { fields, message } = e;
      setErrors(fields && Object.keys(fields).length ? fields : { form: message });
    }
    setBusy(!1);
  };
  return done ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Planned, {
    ...done,
    again: () => setDone(null)
  }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
    noValidate: !0,
    className: "space-y-5",
    onSubmit: (e) => {
      e.preventDefault(), busy || submit();
    },
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WhenFields, {
        value: when,
        onChange: setWhen,
        errors,
        special
      }),
      site.mail && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chips, {
        label: t("How should it go out?"),
        value: channel,
        onChange: setChannel,
        options: [{
          value: "REMINDER",
          label: "Remind me to send it"
        }, {
          value: "EMAIL",
          label: "Email it for me"
        }]
      }),
      channel === "REMINDER" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
        className: "text-muted",
        children: t("At that time a notification pops up on this phone or computer. Tap it, and WhatsApp opens with your wish ready. You press send, so it comes from your own number.")
      }) : user.emailVerified ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
        label: t("Email address of the recipient"),
        error: errors.email,
        hint: t("We delete it after sending."),
        children: (p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
          ...p,
          type: "email",
          autoComplete: "off",
          value: email,
          onChange: (e) => setEmail(e.target.value)
        })
      }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
        className: "space-y-3 rounded-xl bg-tint p-4",
        children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: t("First confirm that {email} is yours. Open the link that we sent you, then come back.", { email: user.email }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
          className: "flex flex-wrap gap-2",
          children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
            size: "sm",
            onClick: () => api("/auth/me").then((r) => {
              r.user && setUser(r.user), r.user?.emailVerified || toast.error(t("It is not confirmed yet"));
            }, (e) => toast.error(e.message)),
            children: t("I have confirmed it")
          }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
            size: "sm",
            variant: "outline",
            onClick: () => api("/me/verify-email", { method: "POST" }).then(() => toast.success(t("Sent. Look in your inbox.")), (e) => toast.error(e.message)),
            children: t("Send the link again")
          })]
        })]
      }),
      (errors.form || errors.timezone || errors.token) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
        role: "alert",
        className: "font-semibold text-danger",
        children: errors.form ?? errors.timezone ?? errors.token
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
        type: "submit",
        size: "lg",
        className: "w-full",
        disabled: busy || channel === "EMAIL" && !user.emailVerified,
        children: [busy && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "animate-spin" }), t("Schedule it")]
      })
    ]
  });
}
function Planned({ item, device, again }) {
  let t = useT(), { user } = useAccount(), { lang } = useLocale(), { mail } = useSite(), byMail = mail && user?.emailVerified;
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
    role: "status",
    className: "space-y-3",
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
        className: "flex items-start gap-2 text-lg font-semibold",
        children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "mt-1 size-5 shrink-0 text-accent" }), whenText(item.sendAt, item.timezone, lang)]
      }),
      item.channel === "EMAIL" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: t("We will email the card to {email}.", { email: item.recipientEmail ?? "" }) }) : device === "on" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [t("This device will remind you."), byMail && ` ${t("We will also email you.")}`] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
        byMail ? `${t("We will email you a reminder.")} ` : "",
        device === "blocked" ? t("Notifications are blocked for this site, so this device cannot remind you.") : needsHomeScreen() ? t(HOME_SCREEN) : t("This device could not be connected to notifications."),
        !byMail && ` ${t("Add the reminder to your calendar, so that you do not miss it.")}`
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
        className: "flex flex-wrap gap-2",
        children: [
          item.channel === "REMINDER" && device === "on" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
            size: "sm",
            onClick: () => test(t),
            children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BellRing, {}), t("Send a test reminder")]
          }),
          item.channel === "REMINDER" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
            asChild: !0,
            size: "sm",
            variant: device === "on" || byMail ? "outline" : "primary",
            children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
              href: `/api/v1/me/schedules/${item.id}/reminder.ics`,
              download: !0,
              children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CalendarPlus, {}), t("Add to my calendar")]
            })
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
            asChild: !0,
            size: "sm",
            variant: "outline",
            children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
              to: "/account#scheduled",
              children: t("See scheduled wishes")
            })
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
            size: "sm",
            variant: "ghost",
            onClick: again,
            children: t("Schedule another time")
          })
        ]
      })
    ]
  });
}
var STATUS = {
  PENDING: "Waiting",
  SENDING: "Being sent",
  READY: "Ready to send",
  SENT: "Sent",
  FAILED: "Not sent",
  CANCELLED: "Cancelled"
};
function ScheduledList() {
  let t = useT(), { pushKey } = useSite(), [items, setItems] = (0, import_react.useState)(null), [query] = useSearchParams(), { hash } = useLocation(), [device, setDevice] = (0, import_react.useState)(null), [homeScreen, setHomeScreen] = (0, import_react.useState)(!1), waiting = items?.some((i) => i.channel === "REMINDER" && i.status === "PENDING"), wanted = query.get("send"), refresh = (0, import_react.useCallback)(() => {
    api("/me/schedules").then((r) => setItems(r.items), (e) => toast.error(e.message));
  }, []);
  (0, import_react.useEffect)(() => {
    refresh(), setHomeScreen(needsHomeScreen()), canRemind() && (setDevice(Notification.permission), Notification.permission === "granted" && pushKey && turnOnReminders(pushKey));
    let timer = setInterval(() => document.visibilityState === "visible" && refresh(), 6e4);
    return () => clearInterval(timer);
  }, [refresh, pushKey]);
  let loaded = items !== null;
  (0, import_react.useEffect)(() => {
    loaded && (wanted || hash === "#scheduled") && document.getElementById(wanted ? `wish-${wanted}` : "scheduled")?.scrollIntoView({ block: "center" });
  }, [
    loaded,
    wanted,
    hash
  ]);
  let order = (i) => i.status === "READY" ? 0 : i.status === "PENDING" || i.status === "SENDING" ? 1 : 2, sorted = [...items ?? []].sort((a, b) => order(a) - order(b));
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
    id: "scheduled",
    className: "scroll-mt-24",
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
        className: "text-3xl",
        children: t("Scheduled wishes")
      }),
      items?.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
        className: "mt-2 text-muted",
        children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Rich, {
          text: t("Nothing is planned. <a>Make a greeting</a>, then choose \u201CSchedule for later\u201D."),
          link: (x) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
            className: "link",
            to: "/create",
            children: x
          })
        })
      }),
      device === "granted" && pushKey && waiting && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
        variant: "outline",
        size: "sm",
        className: "mt-3",
        onClick: () => test(t),
        children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BellRing, {}), t("Send a test reminder")]
      }),
      device === "denied" && waiting && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
        className: "mt-3 rounded-xl bg-tint p-4",
        children: t("Notifications are blocked for this site on this device. Allow them in the settings of your browser to get reminders here.")
      }),
      homeScreen && waiting && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
        className: "mt-3 rounded-xl bg-tint p-4",
        children: t(HOME_SCREEN)
      }),
      device === "default" && pushKey && waiting && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
        className: "mt-3 flex flex-wrap items-center gap-3 rounded-xl bg-tint p-4",
        children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
          className: "flex-1",
          children: t("This device does not remind you yet.")
        }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
          size: "sm",
          onClick: async () => {
            let r = await turnOnReminders(pushKey);
            setDevice(Notification.permission), r === "on" ? toast.success(t("This device will remind you")) : toast.error(t("Reminders could not be turned on"));
          },
          children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BellRing, {}), t("Turn on reminders")]
        })]
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
        className: "mt-3 space-y-3",
        children: sorted.map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Item, {
          i,
          marked: i.id === wanted,
          onChange: refresh
        }, i.id))
      })
    ]
  });
}
function Item({ i, marked, onChange }) {
  let t = useT(), { lang } = useLocale(), text = shareText({
    url: i.url,
    title: i.title,
    festival: i.festival
  }, t), links = shareLinks(text), due = i.status === "READY", say = (e) => {
    toast.error(e.message), onChange();
  }, sent = () => api(`/me/schedules/${i.id}/done`, { method: "POST" }).then(onChange, say);
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
    id: `wish-${i.id}`,
    className: cn("rounded-card border p-4", due || marked ? "border-accent bg-tint" : "border-line bg-surface"),
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
        className: "flex flex-wrap items-start justify-between gap-x-4 gap-y-1",
        children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
          className: "text-lg font-semibold",
          children: [i.available ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
            className: "hover:text-accent",
            to: `/g/${i.token}`,
            children: i.title
          }) : i.title, i.recipientName && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
            className: "font-normal text-muted",
            children: [" \xB7 ", i.recipientName]
          })]
        }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
          className: cn("rounded-full border px-3 text-[.92rem] font-semibold", i.status === "FAILED" ? "border-danger text-danger" : due ? "border-accent text-accent" : "border-line text-muted"),
          children: t(STATUS[i.status])
        })]
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
        className: "mt-1 flex items-center gap-2 text-muted",
        children: [i.channel === "EMAIL" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mail, {
          className: "size-4 shrink-0",
          "aria-label": t("By email")
        }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BellRing, {
          className: "size-4 shrink-0",
          "aria-label": t("Reminder")
        }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [whenText(i.sendAt, i.timezone, lang), i.recipientEmail && ` \xB7 ${i.recipientEmail}`] })]
      }),
      i.problem && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
        className: "mt-2",
        children: i.problem
      }),
      !i.available && i.status !== "SENT" && !i.problem && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
        className: "mt-2",
        children: t("The greeting was removed or its link has ended, so it cannot be sent.")
      }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
        className: "mt-3 flex flex-wrap items-center gap-2",
        children: [
          (due || i.status === "FAILED") && i.available && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
            asChild: !0,
            variant: "whatsapp",
            size: due ? "lg" : "sm",
            children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
              href: links.whatsapp,
              target: "_blank",
              rel: "noopener noreferrer",
              onClick: () => {
                countShare(i.token, "whatsapp"), due && sent();
              },
              children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageCircle, {}), t("Send on WhatsApp")]
            })
          }),
          due && i.available && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
            asChild: !0,
            variant: "outline",
            children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
              to: `/g/${i.token}#share`,
              children: t("Other ways to send")
            })
          }),
          due && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
            variant: "ghost",
            onClick: sent,
            children: t("I have sent it")
          }),
          (i.status === "PENDING" || due) && i.available && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Move, {
            i,
            onDone: onChange
          }),
          i.status !== "SENDING" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
            variant: "ghost",
            size: "sm",
            onClick: () => api(`/me/schedules/${i.id}`, { method: "DELETE" }).then(onChange, say),
            children: i.status === "PENDING" ? t("Cancel it") : t("Remove")
          })
        ]
      })
    ]
  });
}
function Move({ i, onDone }) {
  let t = useT(), [open, setOpen] = (0, import_react.useState)(!1), [when, setWhen] = (0, import_react.useState)(() => onClock(i.sendAt, i.timezone)), [errors, setErrors] = (0, import_react.useState)({});
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Dialog, {
    open,
    onOpenChange: setOpen,
    children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTrigger, {
      asChild: !0,
      children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
        variant: "outline",
        size: "sm",
        children: t("Change time")
      })
    }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogContent, {
      title: t("Change the time"),
      description: i.timezone === zone() ? void 0 : t("The time is for {zone}.", { zone: i.timezone.replaceAll("_", " ") }),
      children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
        noValidate: !0,
        className: "space-y-5",
        onSubmit: async (e) => {
          e.preventDefault();
          try {
            await api(`/me/schedules/${i.id}`, {
              method: "PATCH",
              body: {
                ...when,
                timezone: i.timezone
              }
            }), setOpen(!1), toast.success(t("Time changed")), onDone();
          } catch (x) {
            let { fields, message } = x;
            setErrors(fields && Object.keys(fields).length ? fields : { form: message });
          }
        },
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WhenFields, {
            value: when,
            onChange: setWhen,
            errors
          }),
          errors.form && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
            role: "alert",
            className: "font-semibold text-danger",
            children: errors.form
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
            type: "submit",
            size: "lg",
            className: "w-full",
            children: t("Save")
          })
        ]
      })
    })]
  });
}

export {
  shareText,
  countShare,
  ScheduleBox,
  ScheduledList
};
