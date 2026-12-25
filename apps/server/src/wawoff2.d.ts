declare module 'wawoff2' {
  const api: { decompress(input: Uint8Array): Promise<Uint8Array>; compress(input: Uint8Array): Promise<Uint8Array> };
  export default api;
}
