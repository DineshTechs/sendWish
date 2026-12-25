-- CreateEnum
CREATE TYPE "ReviewStatus" AS ENUM ('DRAFT', 'NEEDS_REVIEW', 'REVIEWED');

-- CreateEnum
CREATE TYPE "FestivalKind" AS ENUM ('FESTIVAL', 'OBSERVANCE', 'NATIONAL_DAY', 'PERSONAL');

-- CreateEnum
CREATE TYPE "CalendarSystem" AS ENUM ('GREGORIAN', 'HINDU_LUNAR', 'HINDU_SOLAR', 'HIJRI', 'CHINESE', 'HEBREW', 'PERSIAN', 'CHRISTIAN', 'TIBETAN', 'NONE');

-- CreateEnum
CREATE TYPE "DateConfidence" AS ENUM ('EXACT', 'CALCULATED', 'EXPECTED', 'VERIFIED');

-- CreateEnum
CREATE TYPE "InfoSection" AS ENUM ('HISTORY', 'ORIGIN', 'WHY', 'SIGNIFICANCE', 'TRADITIONS', 'CELEBRATION', 'FOOD', 'SYMBOLS', 'REGIONAL');

-- CreateEnum
CREATE TYPE "WishCategoryKind" AS ENUM ('TYPE', 'TONE', 'RELATIONSHIP');

-- CreateEnum
CREATE TYPE "TemplateType" AS ENUM ('STATIC', 'ANIMATED', 'INTERACTIVE', 'FULLSCREEN', 'IMAGE');

-- CreateEnum
CREATE TYPE "GreetingStatus" AS ENUM ('ACTIVE', 'REVOKED', 'BLOCKED');

-- CreateEnum
CREATE TYPE "ReportStatus" AS ENUM ('OPEN', 'RESOLVED', 'DISMISSED');

-- CreateEnum
CREATE TYPE "AccountStatus" AS ENUM ('ACTIVE', 'BANNED');

-- CreateEnum
CREATE TYPE "PageType" AS ENUM ('ARTICLE', 'STATIC');

-- CreateTable
CREATE TABLE "Permission" (
    "key" TEXT NOT NULL,
    "label" TEXT NOT NULL,

    CONSTRAINT "Permission_pkey" PRIMARY KEY ("key")
);

-- CreateTable
CREATE TABLE "Role" (
    "id" UUID NOT NULL,
    "key" TEXT NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "Role_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RolePermission" (
    "roleId" UUID NOT NULL,
    "permissionKey" TEXT NOT NULL,

    CONSTRAINT "RolePermission_pkey" PRIMARY KEY ("roleId","permissionKey")
);

-- CreateTable
CREATE TABLE "User" (
    "id" UUID NOT NULL,
    "email" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "passwordHash" TEXT,
    "googleId" TEXT,
    "status" "AccountStatus" NOT NULL DEFAULT 'ACTIVE',
    "roleId" UUID,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lastLoginAt" TIMESTAMP(3),

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Session" (
    "tokenHash" TEXT NOT NULL,
    "userId" UUID NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Session_pkey" PRIMARY KEY ("tokenHash")
);

-- CreateTable
CREATE TABLE "FestivalCategory" (
    "id" UUID NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL DEFAULT '',
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "FestivalCategory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Festival" (
    "id" UUID NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "altNames" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "kind" "FestivalKind" NOT NULL DEFAULT 'FESTIVAL',
    "categoryId" UUID NOT NULL,
    "tradition" TEXT,
    "countries" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "greeting" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "description" TEXT NOT NULL DEFAULT '',
    "calendarSystem" "CalendarSystem" NOT NULL DEFAULT 'GREGORIAN',
    "dateRule" JSONB,
    "dateMethod" TEXT NOT NULL DEFAULT '',
    "durationDays" INTEGER NOT NULL DEFAULT 1,
    "languages" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "scene" TEXT NOT NULL DEFAULT 'lights',
    "palette" TEXT NOT NULL DEFAULT 'marigold',
    "wishesPath" TEXT NOT NULL,
    "importance" INTEGER NOT NULL DEFAULT 0,
    "isMajor" BOOLEAN NOT NULL DEFAULT false,
    "isPublished" BOOLEAN NOT NULL DEFAULT true,
    "reviewStatus" "ReviewStatus" NOT NULL DEFAULT 'NEEDS_REVIEW',
    "reviewedAt" TIMESTAMP(3),
    "imageId" UUID,
    "seoTitle" TEXT,
    "seoDescription" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Festival_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FestivalDate" (
    "id" UUID NOT NULL,
    "festivalId" UUID NOT NULL,
    "year" INTEGER NOT NULL,
    "region" TEXT NOT NULL DEFAULT '',
    "date" DATE NOT NULL,
    "endDate" DATE,
    "confidence" "DateConfidence" NOT NULL DEFAULT 'VERIFIED',
    "source" TEXT NOT NULL,
    "sourceUrl" TEXT,
    "note" TEXT,
    "verifiedBy" TEXT,
    "verifiedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "FestivalDate_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FestivalRegion" (
    "id" UUID NOT NULL,
    "festivalId" UUID NOT NULL,
    "country" TEXT NOT NULL,
    "state" TEXT NOT NULL DEFAULT '',
    "localName" TEXT,
    "note" TEXT,
    "dateOffset" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "FestivalRegion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FestivalHistory" (
    "id" UUID NOT NULL,
    "festivalId" UUID NOT NULL,
    "section" "InfoSection" NOT NULL,
    "lang" TEXT NOT NULL DEFAULT 'en',
    "body" TEXT NOT NULL,
    "status" "ReviewStatus" NOT NULL DEFAULT 'NEEDS_REVIEW',

    CONSTRAINT "FestivalHistory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FestivalSource" (
    "id" UUID NOT NULL,
    "festivalId" UUID NOT NULL,
    "title" TEXT NOT NULL,
    "publisher" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "lastChecked" TIMESTAMP(3),
    "lastStatus" INTEGER,

    CONSTRAINT "FestivalSource_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Language" (
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "nativeName" TEXT NOT NULL,
    "dir" TEXT NOT NULL DEFAULT 'ltr',
    "isEnabled" BOOLEAN NOT NULL DEFAULT true,
    "isReviewed" BOOLEAN NOT NULL DEFAULT false,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "Language_pkey" PRIMARY KEY ("code")
);

-- CreateTable
CREATE TABLE "Translation" (
    "id" UUID NOT NULL,
    "lang" TEXT NOT NULL,
    "entityType" TEXT NOT NULL,
    "entityId" TEXT NOT NULL,
    "field" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "status" "ReviewStatus" NOT NULL DEFAULT 'NEEDS_REVIEW',
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Translation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WishCategory" (
    "id" UUID NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "kind" "WishCategoryKind" NOT NULL DEFAULT 'TYPE',
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "WishCategory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Wish" (
    "id" UUID NOT NULL,
    "festivalId" UUID NOT NULL,
    "lang" TEXT NOT NULL DEFAULT 'en',
    "text" TEXT NOT NULL,
    "textHash" TEXT NOT NULL,
    "isFeatured" BOOLEAN NOT NULL DEFAULT false,
    "isPublished" BOOLEAN NOT NULL DEFAULT true,
    "reviewStatus" "ReviewStatus" NOT NULL DEFAULT 'NEEDS_REVIEW',
    "copyCount" INTEGER NOT NULL DEFAULT 0,
    "shareCount" INTEGER NOT NULL DEFAULT 0,
    "useCount" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Wish_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WishTranslation" (
    "id" UUID NOT NULL,
    "wishId" UUID NOT NULL,
    "lang" TEXT NOT NULL,
    "text" TEXT NOT NULL,
    "status" "ReviewStatus" NOT NULL DEFAULT 'NEEDS_REVIEW',

    CONSTRAINT "WishTranslation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TemplateCategory" (
    "id" UUID NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "TemplateCategory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GreetingTemplate" (
    "id" UUID NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "type" "TemplateType" NOT NULL DEFAULT 'ANIMATED',
    "festivalId" UUID,
    "categoryId" UUID NOT NULL,
    "design" JSONB NOT NULL,
    "languages" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "backgroundId" UUID,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "isFeatured" BOOLEAN NOT NULL DEFAULT false,
    "useCount" INTEGER NOT NULL DEFAULT 0,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "GreetingTemplate_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GreetingLink" (
    "id" UUID NOT NULL,
    "token" TEXT NOT NULL,
    "parentId" UUID,
    "rootId" UUID,
    "depth" INTEGER NOT NULL DEFAULT 0,
    "festivalId" UUID NOT NULL,
    "templateId" UUID,
    "wishId" UUID,
    "lang" TEXT NOT NULL DEFAULT 'en',
    "title" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "design" JSONB NOT NULL,
    "backgroundKey" TEXT,
    "photoId" UUID,
    "senderName" TEXT NOT NULL,
    "senderPhone" TEXT,
    "recipientName" TEXT,
    "manageTokenHash" TEXT NOT NULL,
    "userId" UUID,
    "status" "GreetingStatus" NOT NULL DEFAULT 'ACTIVE',
    "expiresAt" TIMESTAMP(3),
    "creatorHash" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "GreetingLink_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GreetingView" (
    "greetingId" UUID NOT NULL,
    "day" DATE NOT NULL,
    "count" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "GreetingView_pkey" PRIMARY KEY ("greetingId","day")
);

-- CreateTable
CREATE TABLE "GreetingShare" (
    "greetingId" UUID NOT NULL,
    "channel" TEXT NOT NULL,
    "day" DATE NOT NULL,
    "count" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "GreetingShare_pkey" PRIMARY KEY ("greetingId","channel","day")
);

-- CreateTable
CREATE TABLE "GreetingFavorite" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "greetingId" UUID,
    "templateId" UUID,
    "wishId" UUID,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "GreetingFavorite_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UploadedMedia" (
    "id" UUID NOT NULL,
    "key" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "mime" TEXT NOT NULL,
    "width" INTEGER NOT NULL,
    "height" INTEGER NOT NULL,
    "bytes" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "UploadedMedia_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ContentPage" (
    "id" UUID NOT NULL,
    "slug" TEXT NOT NULL,
    "type" "PageType" NOT NULL,
    "title" TEXT NOT NULL,
    "summary" TEXT NOT NULL DEFAULT '',
    "body" TEXT NOT NULL,
    "seoTitle" TEXT,
    "seoDescription" TEXT,
    "isPublished" BOOLEAN NOT NULL DEFAULT false,
    "status" "ReviewStatus" NOT NULL DEFAULT 'NEEDS_REVIEW',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ContentPage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Report" (
    "id" UUID NOT NULL,
    "greetingId" UUID NOT NULL,
    "reason" TEXT NOT NULL,
    "details" TEXT,
    "status" "ReportStatus" NOT NULL DEFAULT 'OPEN',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "resolvedAt" TIMESTAMP(3),
    "resolvedBy" TEXT,

    CONSTRAINT "Report_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AdminActivityLog" (
    "id" UUID NOT NULL,
    "userId" UUID,
    "action" TEXT NOT NULL,
    "entityType" TEXT NOT NULL,
    "entityId" TEXT,
    "details" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AdminActivityLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SiteSetting" (
    "key" TEXT NOT NULL,
    "value" JSONB NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SiteSetting_pkey" PRIMARY KEY ("key")
);

-- CreateTable
CREATE TABLE "VisitorDay" (
    "day" DATE NOT NULL,
    "visitor" TEXT NOT NULL,
    "lang" TEXT NOT NULL,

    CONSTRAINT "VisitorDay_pkey" PRIMARY KEY ("day","visitor")
);

-- CreateTable
CREATE TABLE "PageCount" (
    "day" DATE NOT NULL,
    "path" TEXT NOT NULL,
    "count" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "PageCount_pkey" PRIMARY KEY ("day","path")
);

-- CreateTable
CREATE TABLE "_FestivalCategories" (
    "A" UUID NOT NULL,
    "B" UUID NOT NULL,

    CONSTRAINT "_FestivalCategories_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateTable
CREATE TABLE "_WishToWishCategory" (
    "A" UUID NOT NULL,
    "B" UUID NOT NULL,

    CONSTRAINT "_WishToWishCategory_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE UNIQUE INDEX "Role_key_key" ON "Role"("key");

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "User_googleId_key" ON "User"("googleId");

-- CreateIndex
CREATE INDEX "User_roleId_idx" ON "User"("roleId");

-- CreateIndex
CREATE INDEX "Session_userId_idx" ON "Session"("userId");

-- CreateIndex
CREATE INDEX "Session_expiresAt_idx" ON "Session"("expiresAt");

-- CreateIndex
CREATE UNIQUE INDEX "FestivalCategory_slug_key" ON "FestivalCategory"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "Festival_slug_key" ON "Festival"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "Festival_wishesPath_key" ON "Festival"("wishesPath");

-- CreateIndex
CREATE INDEX "Festival_categoryId_idx" ON "Festival"("categoryId");

-- CreateIndex
CREATE INDEX "Festival_isPublished_importance_idx" ON "Festival"("isPublished", "importance");

-- CreateIndex
CREATE INDEX "FestivalDate_year_idx" ON "FestivalDate"("year");

-- CreateIndex
CREATE UNIQUE INDEX "FestivalDate_festivalId_year_region_date_key" ON "FestivalDate"("festivalId", "year", "region", "date");

-- CreateIndex
CREATE INDEX "FestivalRegion_country_state_idx" ON "FestivalRegion"("country", "state");

-- CreateIndex
CREATE UNIQUE INDEX "FestivalRegion_festivalId_country_state_key" ON "FestivalRegion"("festivalId", "country", "state");

-- CreateIndex
CREATE UNIQUE INDEX "FestivalHistory_festivalId_section_lang_key" ON "FestivalHistory"("festivalId", "section", "lang");

-- CreateIndex
CREATE UNIQUE INDEX "FestivalSource_festivalId_url_key" ON "FestivalSource"("festivalId", "url");

-- CreateIndex
CREATE INDEX "Translation_lang_entityType_idx" ON "Translation"("lang", "entityType");

-- CreateIndex
CREATE UNIQUE INDEX "Translation_entityType_entityId_field_lang_key" ON "Translation"("entityType", "entityId", "field", "lang");

-- CreateIndex
CREATE UNIQUE INDEX "WishCategory_slug_key" ON "WishCategory"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "Wish_textHash_key" ON "Wish"("textHash");

-- CreateIndex
CREATE INDEX "Wish_festivalId_lang_isPublished_idx" ON "Wish"("festivalId", "lang", "isPublished");

-- CreateIndex
CREATE INDEX "Wish_shareCount_idx" ON "Wish"("shareCount");

-- CreateIndex
CREATE UNIQUE INDEX "WishTranslation_wishId_lang_key" ON "WishTranslation"("wishId", "lang");

-- CreateIndex
CREATE UNIQUE INDEX "TemplateCategory_slug_key" ON "TemplateCategory"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "GreetingTemplate_slug_key" ON "GreetingTemplate"("slug");

-- CreateIndex
CREATE INDEX "GreetingTemplate_festivalId_isActive_idx" ON "GreetingTemplate"("festivalId", "isActive");

-- CreateIndex
CREATE INDEX "GreetingTemplate_categoryId_idx" ON "GreetingTemplate"("categoryId");

-- CreateIndex
CREATE UNIQUE INDEX "GreetingLink_token_key" ON "GreetingLink"("token");

-- CreateIndex
CREATE INDEX "GreetingLink_parentId_idx" ON "GreetingLink"("parentId");

-- CreateIndex
CREATE INDEX "GreetingLink_rootId_idx" ON "GreetingLink"("rootId");

-- CreateIndex
CREATE INDEX "GreetingLink_festivalId_createdAt_idx" ON "GreetingLink"("festivalId", "createdAt");

-- CreateIndex
CREATE INDEX "GreetingLink_templateId_idx" ON "GreetingLink"("templateId");

-- CreateIndex
CREATE INDEX "GreetingLink_wishId_idx" ON "GreetingLink"("wishId");

-- CreateIndex
CREATE INDEX "GreetingLink_userId_idx" ON "GreetingLink"("userId");

-- CreateIndex
CREATE INDEX "GreetingLink_createdAt_idx" ON "GreetingLink"("createdAt");

-- CreateIndex
CREATE INDEX "GreetingLink_creatorHash_idx" ON "GreetingLink"("creatorHash");

-- CreateIndex
CREATE INDEX "GreetingView_day_idx" ON "GreetingView"("day");

-- CreateIndex
CREATE INDEX "GreetingShare_day_idx" ON "GreetingShare"("day");

-- CreateIndex
CREATE UNIQUE INDEX "GreetingFavorite_userId_greetingId_key" ON "GreetingFavorite"("userId", "greetingId");

-- CreateIndex
CREATE UNIQUE INDEX "GreetingFavorite_userId_templateId_key" ON "GreetingFavorite"("userId", "templateId");

-- CreateIndex
CREATE UNIQUE INDEX "GreetingFavorite_userId_wishId_key" ON "GreetingFavorite"("userId", "wishId");

-- CreateIndex
CREATE UNIQUE INDEX "UploadedMedia_key_key" ON "UploadedMedia"("key");

-- CreateIndex
CREATE UNIQUE INDEX "ContentPage_slug_key" ON "ContentPage"("slug");

-- CreateIndex
CREATE INDEX "Report_status_createdAt_idx" ON "Report"("status", "createdAt");

-- CreateIndex
CREATE INDEX "Report_greetingId_idx" ON "Report"("greetingId");

-- CreateIndex
CREATE INDEX "AdminActivityLog_createdAt_idx" ON "AdminActivityLog"("createdAt");

-- CreateIndex
CREATE INDEX "AdminActivityLog_userId_idx" ON "AdminActivityLog"("userId");

-- CreateIndex
CREATE INDEX "_FestivalCategories_B_index" ON "_FestivalCategories"("B");

-- CreateIndex
CREATE INDEX "_WishToWishCategory_B_index" ON "_WishToWishCategory"("B");

-- AddForeignKey
ALTER TABLE "RolePermission" ADD CONSTRAINT "RolePermission_roleId_fkey" FOREIGN KEY ("roleId") REFERENCES "Role"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RolePermission" ADD CONSTRAINT "RolePermission_permissionKey_fkey" FOREIGN KEY ("permissionKey") REFERENCES "Permission"("key") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "User" ADD CONSTRAINT "User_roleId_fkey" FOREIGN KEY ("roleId") REFERENCES "Role"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Session" ADD CONSTRAINT "Session_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Festival" ADD CONSTRAINT "Festival_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "FestivalCategory"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Festival" ADD CONSTRAINT "Festival_imageId_fkey" FOREIGN KEY ("imageId") REFERENCES "UploadedMedia"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FestivalDate" ADD CONSTRAINT "FestivalDate_festivalId_fkey" FOREIGN KEY ("festivalId") REFERENCES "Festival"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FestivalRegion" ADD CONSTRAINT "FestivalRegion_festivalId_fkey" FOREIGN KEY ("festivalId") REFERENCES "Festival"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FestivalHistory" ADD CONSTRAINT "FestivalHistory_festivalId_fkey" FOREIGN KEY ("festivalId") REFERENCES "Festival"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FestivalSource" ADD CONSTRAINT "FestivalSource_festivalId_fkey" FOREIGN KEY ("festivalId") REFERENCES "Festival"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Wish" ADD CONSTRAINT "Wish_festivalId_fkey" FOREIGN KEY ("festivalId") REFERENCES "Festival"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WishTranslation" ADD CONSTRAINT "WishTranslation_wishId_fkey" FOREIGN KEY ("wishId") REFERENCES "Wish"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GreetingTemplate" ADD CONSTRAINT "GreetingTemplate_festivalId_fkey" FOREIGN KEY ("festivalId") REFERENCES "Festival"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GreetingTemplate" ADD CONSTRAINT "GreetingTemplate_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "TemplateCategory"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GreetingTemplate" ADD CONSTRAINT "GreetingTemplate_backgroundId_fkey" FOREIGN KEY ("backgroundId") REFERENCES "UploadedMedia"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GreetingLink" ADD CONSTRAINT "GreetingLink_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES "GreetingLink"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GreetingLink" ADD CONSTRAINT "GreetingLink_festivalId_fkey" FOREIGN KEY ("festivalId") REFERENCES "Festival"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GreetingLink" ADD CONSTRAINT "GreetingLink_templateId_fkey" FOREIGN KEY ("templateId") REFERENCES "GreetingTemplate"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GreetingLink" ADD CONSTRAINT "GreetingLink_wishId_fkey" FOREIGN KEY ("wishId") REFERENCES "Wish"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GreetingLink" ADD CONSTRAINT "GreetingLink_photoId_fkey" FOREIGN KEY ("photoId") REFERENCES "UploadedMedia"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GreetingLink" ADD CONSTRAINT "GreetingLink_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GreetingView" ADD CONSTRAINT "GreetingView_greetingId_fkey" FOREIGN KEY ("greetingId") REFERENCES "GreetingLink"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GreetingShare" ADD CONSTRAINT "GreetingShare_greetingId_fkey" FOREIGN KEY ("greetingId") REFERENCES "GreetingLink"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GreetingFavorite" ADD CONSTRAINT "GreetingFavorite_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GreetingFavorite" ADD CONSTRAINT "GreetingFavorite_greetingId_fkey" FOREIGN KEY ("greetingId") REFERENCES "GreetingLink"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GreetingFavorite" ADD CONSTRAINT "GreetingFavorite_templateId_fkey" FOREIGN KEY ("templateId") REFERENCES "GreetingTemplate"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GreetingFavorite" ADD CONSTRAINT "GreetingFavorite_wishId_fkey" FOREIGN KEY ("wishId") REFERENCES "Wish"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Report" ADD CONSTRAINT "Report_greetingId_fkey" FOREIGN KEY ("greetingId") REFERENCES "GreetingLink"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AdminActivityLog" ADD CONSTRAINT "AdminActivityLog_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_FestivalCategories" ADD CONSTRAINT "_FestivalCategories_A_fkey" FOREIGN KEY ("A") REFERENCES "Festival"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_FestivalCategories" ADD CONSTRAINT "_FestivalCategories_B_fkey" FOREIGN KEY ("B") REFERENCES "FestivalCategory"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_WishToWishCategory" ADD CONSTRAINT "_WishToWishCategory_A_fkey" FOREIGN KEY ("A") REFERENCES "Wish"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_WishToWishCategory" ADD CONSTRAINT "_WishToWishCategory_B_fkey" FOREIGN KEY ("B") REFERENCES "WishCategory"("id") ON DELETE CASCADE ON UPDATE CASCADE;
