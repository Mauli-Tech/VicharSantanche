import { Injectable } from '@angular/core';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://vcseurzvmjijtkgwvwik.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZjc2V1cnp2bWppanRrZ3d2d2lrIiwicm9sZSI6ImFub24iLCJpYXQiOjE2OTE3NDE2OTIsImV4cCI6MjAwNzMxNzY5Mn0.rkJhykF1oDXkhItzfJVsu4pxJFQ7kxZdB4rmz38bKbs';
const supabase = createClient(supabaseUrl, supabaseKey);

export type SearchScope = 'all' | 'gita' | 'dnyaneshwari' | 'ramcharitmanas';

export interface VerseSearchResult {
  source: 'gita' | 'dnyaneshwari' | 'ramcharitmanas';
  kind: 'shlok' | 'ovi' | 'sopan' | 'chaupai';
  title: string;
  subtitle: string;
  text: string;
  meaning?: string;
  route: any[];
  queryParams?: Record<string, string | number>;
}

function sanitizePostgrestPattern(raw: string): string {
  return raw.replace(/[,()%*\\]/g, ' ').replace(/\s+/g, ' ').trim();
}

function sortShlokData(data: any) {
  data.sort(function (a: any, b: any) {
    const keyA = a.shlok_no;
    const keyB = b.shlok_no;
    if (keyA < keyB) return -1;
    if (keyA > keyB) return 1;
    return 0;
  });
  return data;
}

function sortChaupaiData(data: any) {
  data.sort(function (a: any, b: any) {
    const keyA = a.serial_no;
    const keyB = b.serial_no;
    if (keyA < keyB) return -1;
    if (keyA > keyB) return 1;
    return 0;
  });
  return data;
}

function sortSopanData(data: any) {
  data.sort(function (a: any, b: any) {
    const keyA = a.sopan_no;
    const keyB = b.sopan_no;
    if (keyA < keyB) return -1;
    if (keyA > keyB) return 1;
    return 0;
  });
  return data;
}

@Injectable({
  providedIn: 'root'
})
export class DatabaseService {
  constructor() {}

  async getAdhyay(adhyay_no: number) {
    let { data, error } = await supabase.from('Shlok').select('*').eq('adhyay_no', adhyay_no);
    if (error) {
      console.log(error);
      return { error: error };
    }
    data = sortShlokData(data);
    return data;
  }

  async getOvi(adhyay_no: number, page: number = 1, pageSize: number = 500) {
    const from = (page - 1) * pageSize;
    const to = from + pageSize - 1;

    const { data, error, count } = await supabase
      .from('Ovi')
      .select('*', { count: 'exact' })
      .eq('adhyay', adhyay_no)
      .order('ovi_no', { ascending: true })
      .range(from, to);

    if (error) {
      console.log(error);
      return { error: error };
    }

    return { data: data ?? [], count: count ?? 0 };
  }

  async getShloksByNumbers(adhyay_no: number, shlokNumbers: number[]) {
    if (shlokNumbers.length === 0) {
      return { data: [] };
    }

    const { data, error } = await supabase
      .from('Shlok')
      .select('adhyay_no, shlok_no, shlok, arth')
      .eq('adhyay_no', adhyay_no)
      .in('shlok_no', shlokNumbers);

    if (error) {
      console.error(error);
      return { error };
    }

    return { data: data ?? [] };
  }

  async getChaupai(kand_no: number, sopan_no: number) {
    let { data, error } = await supabase
      .from('Chaupai')
      .select('*')
      .eq('kand_no', kand_no)
      .eq('sopan_no', sopan_no);
    if (error) {
      console.log(error);
      return { error: error };
    }
    data = sortChaupaiData(data);
    return data;
  }

  async getSopan(kand_no: number) {
    let { data, error } = await supabase.from('Sopan').select('*').eq('kand_no', kand_no);
    if (error) {
      console.log(error);
      return { error: error };
    }
    data = sortSopanData(data);
    return data;
  }

  async getSopanDetails(kand_no: number, sopan_no: number) {
    let { data, error } = await supabase
      .from('Sopan')
      .select('*')
      .eq('kand_no', kand_no)
      .eq('sopan_no', sopan_no);
    if (error) {
      console.log(error);
      return { error: error };
    }
    data = sortSopanData(data);
    return data;
  }

  async searchVerses(rawQuery: string, scope: SearchScope = 'all'): Promise<VerseSearchResult[]> {
    const clean = sanitizePostgrestPattern(rawQuery);
    if (clean.length < 2) {
      return [];
    }

    const pattern = `%${clean}%`;
    const tasks: Array<Promise<VerseSearchResult[]>> = [];

    if (scope === 'all' || scope === 'gita') {
      tasks.push(
        (async () => {
          const { data, error } = await supabase
            .from('Shlok')
            .select('adhyay_no, shlok_no, shlok, arth')
            .or(`shlok.ilike.${pattern},arth.ilike.${pattern}`)
            .limit(10);
          if (error || !Array.isArray(data)) {
            return [];
          }
          return data.map((row: any) => ({
            source: 'gita' as const,
            kind: 'shlok' as const,
            title: `श्रीमद्‌भगवद्‌गीता • अध्याय ${row.adhyay_no}`,
            subtitle: `श्लोक ${row.shlok_no}`,
            text: row.shlok || '',
            meaning: row.arth || '',
            route: ['/gita/adhyay', row.adhyay_no],
            queryParams: { q: clean, verse: row.shlok_no }
          }));
        })()
      );
    }

    if (scope === 'all' || scope === 'dnyaneshwari') {
      tasks.push(
        (async () => {
          const { data, error } = await supabase
            .from('Ovi')
            .select('adhyay, ovi_no, ovi, ovi_arth')
            .or(`ovi.ilike.${pattern},ovi_arth.ilike.${pattern}`)
            .limit(10);
          if (error || !Array.isArray(data)) {
            return [];
          }
          return data.map((row: any) => ({
            source: 'dnyaneshwari' as const,
            kind: 'ovi' as const,
            title: `श्री ज्ञानेश्वरी • अध्याय ${row.adhyay}`,
            subtitle: `ओवी ${row.ovi_no}`,
            text: row.ovi || '',
            meaning: row.ovi_arth || '',
            route: ['/dnyaneshwari/adhyay', row.adhyay],
            queryParams: { q: clean, verse: row.ovi_no }
          }));
        })()
      );
    }

    if (scope === 'all' || scope === 'ramcharitmanas') {
      tasks.push(
        (async () => {
          const [sopanRes, chaupaiRes] = await Promise.all([
            supabase
              .from('Sopan')
              .select('kand_no, sopan_no, sopan_name')
              .ilike('sopan_name', pattern)
              .limit(6),
            supabase
              .from('Chaupai')
              .select('kand_no, sopan_no, serial_no, chaupai, arth')
              .or(`chaupai.ilike.${pattern},arth.ilike.${pattern}`)
              .limit(10)
          ]);

          const results: VerseSearchResult[] = [];
          if (!sopanRes.error && Array.isArray(sopanRes.data)) {
            for (const row of sopanRes.data) {
              results.push({
                source: 'ramcharitmanas',
                kind: 'sopan',
                title: `श्रीरामचरितमानस • काण्ड ${row.kand_no}`,
                subtitle: `सोपान ${row.sopan_no}`,
                text: row.sopan_name || '',
                route: ['/shriramcharitmanas/kand', row.kand_no, row.sopan_no]
              });
            }
          }

          if (!chaupaiRes.error && Array.isArray(chaupaiRes.data)) {
            for (const row of chaupaiRes.data) {
              results.push({
                source: 'ramcharitmanas',
                kind: 'chaupai',
                title: `श्रीरामचरितमानस • काण्ड ${row.kand_no}, सोपान ${row.sopan_no}`,
                subtitle: 'चौपाई',
                text: row.chaupai || '',
                meaning: row.arth || '',
                route: ['/shriramcharitmanas/kand', row.kand_no, row.sopan_no],
                queryParams: { q: clean }
              });
            }
          }
          return results;
        })()
      );
    }

    const settled = await Promise.all(tasks);
    return settled.flat();
  }
}
