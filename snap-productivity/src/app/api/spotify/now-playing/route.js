import { NextResponse } from "next/server";

export async function GET(req) {
  // Get token from Authorization header (sent by the client)
  const authHeader = req.headers.get("Authorization");
  const token = authHeader && authHeader.startsWith("Bearer ") 
    ? authHeader.substring(7) 
    : null;

  if (!token) {
    return NextResponse.json({ isPlaying: false, error: "No token provided" }, { status: 401 });
  }

  try {
    const res = await fetch("https://api.spotify.com/v1/me/player/currently-playing", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      next: { revalidate: 0 }, // always fresh
    });

    if (res.status === 204) {
      // 204 means no track is playing
      return NextResponse.json({ isPlaying: false });
    }

    if (res.status === 401) {
      // Token expired
      return NextResponse.json({ isPlaying: false, expired: true }, { status: 401 });
    }

    if (res.status > 400) {
      return NextResponse.json({ isPlaying: false });
    }

    const data = await res.json();
    
    // Check if data is valid
    if (!data || !data.item) {
      return NextResponse.json({ isPlaying: false });
    }

    const isPlaying = data.is_playing;
    const title = data.item.name;
    const artist = data.item.artists.map((_artist) => _artist.name).join(", ");
    const albumImageUrl = data.item.album.images[0]?.url;
    const songUrl = data.item.external_urls.spotify;
    const progressMs = data.progress_ms;
    const durationMs = data.item.duration_ms;

    return NextResponse.json({
      isPlaying,
      title,
      artist,
      albumImageUrl,
      songUrl,
      progressMs,
      durationMs
    });
  } catch (error) {
    console.error("Spotify Error:", error);
    return NextResponse.json({ isPlaying: false, error: "Failed to fetch" });
  }
}
