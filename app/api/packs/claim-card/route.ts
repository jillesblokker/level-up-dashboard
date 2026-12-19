import { NextResponse } from 'next/server';
import { supabaseServer } from '@/lib/supabase/server-client';
import { auth } from '@clerk/nextjs/server';
import { grantReward } from '@/app/api/kingdom/grantReward';

function getDuplicateGoldByCardNumber(cardNumber: number): number {
    if (cardNumber >= 9) return 200; // Mythic / Ultra Special
    if (cardNumber >= 7) return 125; // Very Epic
    if (cardNumber >= 4) return 75;  // Rare / Uncommon
    return 40;                       // Common
}

export async function POST(req: Request) {
    try {
        const { userId } = await auth();
        if (!userId) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { cardId, variantId } = await req.json();
        const cardNum = parseInt(String(cardId), 10) || 1;

        // Check if user already owns this card
        const { data: existing } = await supabaseServer
            .from('user_mythic_cards')
            .select('id')
            .eq('user_id', userId)
            .eq('card_id', String(cardId))
            .eq('variant_id', String(variantId))
            .limit(1);

        const isNew = !existing || existing.length === 0;
        let duplicateGold = 0;

        if (isNew) {
            const { error } = await supabaseServer
                .from('user_mythic_cards')
                .insert({
                    user_id: userId,
                    card_id: String(cardId),
                    variant_id: String(variantId),
                });

            if (error) {
                console.error('Error claiming card:', error);
                return NextResponse.json({ error: 'Failed to claim card' }, { status: 500 });
            }
        } else {
            // Convert duplicate card directly into gold scaled by card rarity
            duplicateGold = getDuplicateGoldByCardNumber(cardNum);
            await grantReward({
                userId,
                type: 'gold',
                amount: duplicateGold,
                context: `mythic-card-duplicate-${cardId}`,
            });
        }

        return NextResponse.json({ success: true, isNew, duplicateGold });
    } catch (error) {
        console.error('Claim card error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
