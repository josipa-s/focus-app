import type { Ambient } from "../types";
import { supabase } from "./supabase";

type AmbientRow = {
  id: string
  title: string
  category_id: string
  source_type: 'youtube' | 'file'
  source_id: string
  thumbnail_url: string
  channel: { name: string; url: string } | null
}

function toAmbient(row: AmbientRow): Ambient {
  return {
    id: row.id,
    title: row.title,
    categoryId: row.category_id,
    thumbnail: row.thumbnail_url,
    channel: row.channel ?? { name: 'Unknown', url: '' },
    source:
      row.source_type === 'youtube'
        ? { type: 'youtube', videoId: row.source_id }
        : { type: 'file', url: row.source_id },
  }
}

export async function fetchAmbients(): Promise<Ambient[]> {
    const { data, error } = await supabase.from("ambients").select("*, channel:channels(name, url)").order("sort_order").order("title");
    if (error) {
        throw new Error(error.message);
    }
    console.log('raw ambients', data, error)
    return data.map(toAmbient);
}

export async function fetchCategories(): Promise<{ id: string; name: string }[]> {
    const { data, error } = await supabase.from("categories").select("*").order("sort_order");
    if (error) {
        throw new Error(error.message);
    }
    return data;
}