export interface VideoStreamInfo {
  provider: "mux" | "supabase" | "demo";
  configured: boolean;
  hlsUrl: string | null;
  posterUrl: string | null;
  setupMessage?: string;
}

export function isMuxConfigured(): boolean {
  return Boolean(
    process.env.MUX_TOKEN_ID?.trim() && process.env.MUX_TOKEN_SECRET?.trim()
  );
}

/**
 * Resolves playback URLs behind a provider adapter so SHYN can swap
 * Mux / Supabase / Cloudflare Stream without changing UI components.
 */
export function resolveVideoStreamInfo(opts: {
  videoProvider?: "mux" | "supabase" | "demo" | null;
  playbackId?: string | null;
  signedStorageUrl?: string | null;
  posterUrl?: string | null;
}): VideoStreamInfo {
  if (opts.videoProvider === "mux" && opts.playbackId) {
    const configured = isMuxConfigured();
    return {
      provider: "mux",
      configured,
      hlsUrl: `https://stream.mux.com/${opts.playbackId}.m3u8`,
      posterUrl:
        opts.posterUrl ||
        `https://image.mux.com/${opts.playbackId}/thumbnail.webp?time=2`,
      setupMessage: configured
        ? undefined
        : "Mux credentials are not configured yet; using public playback ID preview if available.",
    };
  }

  if (opts.videoProvider === "supabase" && opts.signedStorageUrl) {
    return {
      provider: "supabase",
      configured: true,
      hlsUrl: opts.signedStorageUrl,
      posterUrl: opts.posterUrl ?? null,
    };
  }

  return {
    provider: "demo",
    configured: false,
    hlsUrl: null,
    posterUrl: opts.posterUrl ?? null,
    setupMessage:
      "Sample video placeholder — connect Mux credentials or upload a video file in Studio Media Manager.",
  };
}
