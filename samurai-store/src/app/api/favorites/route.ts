import { NextRequest, NextResponse } from 'next/server';
import { executeQuery } from '@/lib/db';
import { AuthUser, getAuthUser } from '@/lib/auth';

type Favorite = {
  id: number;
  product_id: number;
  user_id: number;
  created_at: Date;
};

export async function GET(request: NextRequest) {
  try{

    const user: AuthUser | null = await getAuthUser();
    if (!user) {
      return NextResponse.json({ message: 'ログインしてください。' }, { status: 401 });
    }

    const favorites = await executeQuery<Favorite[]>(`
        SELECT
          id,
          product_id,
          user_id,
          created_at
        FROM favorites
        WHERE user_id = ?
        ORDER BY created_at DESC;
    `, [user.userId]);

    return NextResponse.json({ favorites });

  } catch (error) {
      console.error('お気に入り取得エラー：', error);
      return NextResponse.json(
        { message: 'サーバーエラーが発生しました。' },
        { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
    try {

        const {  product_id } = await request.json();
        const user_id: AuthUser | null = await getAuthUser();
        if (!user_id) {
            return NextResponse.json({ message: 'ログインしてください。' }, { status: 401 });
        }

        await executeQuery(`
            INSERT IGNORE INTO favorites (product_id, user_id)
            VALUES (?, ?);
            `, [product_id, user_id]
        );

        return NextResponse.json({ message: 'お気に入りに追加しました。' });
    } catch (err) {
        console.error('お気に入り送信エラー：', err);
        return NextResponse.json({ message: 'サーバーエラーが発生しました。' }, { status: 500 });
    }
}