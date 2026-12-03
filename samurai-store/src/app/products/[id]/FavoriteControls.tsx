'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

type FavoriteControlsProps = {
    productId: number;
    message: string;
    loggedIn : boolean;
};

// お気に入り制御用コンポーネント（商品詳細ページ専用）
export default function FavoriteControls({ productId, message, loggedIn }: FavoriteControlsProps) {

    const router = useRouter();
    const [isFavorite, setIsFavorite] = useState(false);
    const [disabled, setDisabled] = useState(false);
    const handleFavoriteToggle = async () => {
        try {
            setDisabled(true); // リンクを無効化する

            if (!loggedIn) {
                console.error('レビューの投稿にはログインが必要です。');
                return;
            }
            // お気に入り追加有無に応じて、POSTまたはDELETEリクエストを送信する
            if (isFavorite) {
                const res = await fetch(`/api/favorites/${productId}`, {
                    method: 'DELETE',
                });
                if(res.ok) {
                    setIsFavorite(false); // お気に入りリンクを反対のお気に入り状態に切り替える
                    router.refresh();
                } else {
                    const data = await res.json();
                    console.error('お気に入り解除エラー：', data.message);
                }
            } else {
                const res = await fetch(`/api/favorites/${productId}`, {
                    method: 'POST',
                });
                if(res.ok) {
                    setIsFavorite(true); // お気に入りリンクを反対のお気に入り状態に切り替える
                    router.refresh();
                } else {
                    const data = await res.json();
                    console.error('お気に入り追加エラー：', data.message);
                }
            }
        } catch (error) {
            console.error('お気に入り切替エラー：', error);
        } finally {
            setDisabled(false); // リンクを有効化する
        }
    };

    const badgeStyle = "text-teal-800 hover:underline cursor-pointer font-family: sans-serif";

    return (
        <button className={badgeStyle}
            onClick={handleFavoriteToggle} disabled={disabled}>
            {isFavorite ? '♥' : '♡'} {message}
        </button>
    );
}