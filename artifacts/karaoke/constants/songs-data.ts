export interface Song {
  num: number;
  title: string;
  artist: string;
  category: string;
  type: string;
}

const rawData = require("../assets/songs.json") as Song[];

export const ALL_SONGS: Song[] = rawData;

export const SONG_TYPES = ["MIDI", "MP3", "MTV", "Video", "Movie"] as const;
export type SongType = (typeof SONG_TYPES)[number];

export function getTypeColor(
  type: string,
  colors: Record<string, string>
): string {
  switch (type.toUpperCase()) {
    case "MIDI":
      return colors.midi;
    case "MP3":
      return colors.mp3;
    case "MTV":
      return colors.mtv;
    case "VIDEO":
      return colors.video;
    case "MOVIE":
      return colors.movie;
    default:
      return colors.mutedForeground;
  }
}

export function getTypeIcon(type: string): string {
  switch (type.toUpperCase()) {
    case "MIDI":
      return "musical-notes";
    case "MP3":
      return "headset";
    case "MTV":
      return "videocam";
    case "VIDEO":
      return "play-circle";
    case "MOVIE":
      return "film";
    default:
      return "musical-note";
  }
}
