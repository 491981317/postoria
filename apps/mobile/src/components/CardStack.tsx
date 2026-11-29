import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { CARD_RATIO, CardFace } from '@/components/CardFace';
import type { PublicCard } from '@/types/card';

/** Visible height of each card in the Wallet-style stack. */
const PEEK = 78;

export function CardStack({
  cards,
  onPress,
}: {
  cards: (PublicCard & { is_public?: boolean })[];
  onPress: (id: string) => void;
}) {
  const [width, setWidth] = useState(0);
  const cardHeight = width / CARD_RATIO;
  if (cards.length === 0) return null;

  return (
    <View
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      style={{ height: width ? PEEK * (cards.length - 1) + cardHeight : 0 }}
    >
      {width
        ? cards.map((card, index) => (
            <Pressable
              key={card.id}
              onPress={() => onPress(card.id)}
              accessibilityRole="button"
              accessibilityLabel={card.title}
              style={({ pressed }) => ({
                position: 'absolute',
                left: 0,
                right: 0,
                top: index * PEEK,
                zIndex: index,
                transform: [{ translateY: pressed ? -8 : 0 }],
              })}
            >
              <CardFace card={card} />
            </Pressable>
          ))
        : null}
    </View>
  );
}
