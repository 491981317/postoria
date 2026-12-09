import { useCallback, useMemo, useRef, useState, type ReactNode } from 'react';
import { Animated, PanResponder, View, type ViewStyle } from 'react-native';
import { Icon } from '@/components/Icon';
import { C } from '@/theme';

// userSelect is a react-native-web style (stops text selection while dragging);
// it isn't in the native ViewStyle type and has no effect on iOS.
const userSelect = (value: 'auto' | 'none') => ({ userSelect: value }) as ViewStyle;

/**
 * 只用 React Native 自带的 PanResponder + Animated 实现的拖动排序列表，
 * 不需要额外依赖。要求每行高度固定（rowHeight）。
 * 按住每行的拖动把手（renderItem 提供的 handle）上下拖动即可排序。
 */
export function DraggableList<T>({
  items,
  keyExtractor,
  rowHeight,
  renderItem,
  onReorder,
  onDragActiveChange,
}: {
  items: T[];
  keyExtractor: (item: T) => string;
  rowHeight: number;
  renderItem: (item: T, index: number, handle: ReactNode) => ReactNode;
  onReorder: (from: number, to: number) => void;
  /** 拖动开始/结束时回调，用于暂停外层 ScrollView 的滚动 */
  onDragActiveChange?: (active: boolean) => void;
}) {
  const dragY = useRef(new Animated.Value(0)).current;
  const fromRef = useRef<number | null>(null);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const count = items.length;

  const targetIndex = useCallback(
    (from: number, dy: number) => Math.max(0, Math.min(count - 1, from + Math.round(dy / rowHeight))),
    [count, rowHeight],
  );

  const onStart = useCallback(
    (index: number) => {
      fromRef.current = index;
      dragY.setValue(0);
      setDragIndex(index);
      setHoverIndex(index);
      onDragActiveChange?.(true);
    },
    [dragY, onDragActiveChange],
  );

  const onMove = useCallback(
    (dy: number) => {
      const from = fromRef.current;
      if (from === null) return;
      dragY.setValue(dy);
      const to = targetIndex(from, dy);
      setHoverIndex((prev) => (prev === to ? prev : to));
    },
    [dragY, targetIndex],
  );

  const onEnd = useCallback(
    (dy: number) => {
      const from = fromRef.current;
      fromRef.current = null;
      dragY.setValue(0);
      setDragIndex(null);
      setHoverIndex(null);
      onDragActiveChange?.(false);
      if (from === null) return;
      const to = targetIndex(from, dy);
      if (to !== from) onReorder(from, to);
    },
    [dragY, onDragActiveChange, onReorder, targetIndex],
  );

  return (
    // userSelect: avoid selecting text while dragging on web (no effect on iOS)
    <View style={[{ height: rowHeight * count }, userSelect(dragIndex === null ? 'auto' : 'none')]}>
      {items.map((item, index) => {
        let shift = 0;
        if (dragIndex !== null && hoverIndex !== null && index !== dragIndex) {
          if (dragIndex < hoverIndex && index > dragIndex && index <= hoverIndex) shift = -rowHeight;
          if (dragIndex > hoverIndex && index < dragIndex && index >= hoverIndex) shift = rowHeight;
        }
        const isDragging = index === dragIndex;
        const style = {
          position: 'absolute' as const,
          left: 0,
          right: 0,
          top: index * rowHeight,
          height: rowHeight,
          zIndex: isDragging ? 10 : 0,
          opacity: isDragging ? 0.9 : 1,
          transform: [{ translateY: isDragging ? dragY : shift }],
        };
        return (
          <Animated.View key={keyExtractor(item)} style={style}>
            <Row index={index} onStart={onStart} onMove={onMove} onEnd={onEnd}>
              {(handle) => renderItem(item, index, handle)}
            </Row>
          </Animated.View>
        );
      })}
    </View>
  );
}

function Row({
  index,
  onStart,
  onMove,
  onEnd,
  children,
}: {
  index: number;
  onStart: (index: number) => void;
  onMove: (dy: number) => void;
  onEnd: (dy: number) => void;
  children: (handle: ReactNode) => ReactNode;
}) {
  const responder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: () => onStart(index),
        onPanResponderMove: (_, g) => onMove(g.dy),
        onPanResponderRelease: (_, g) => onEnd(g.dy),
        onPanResponderTerminate: (_, g) => onEnd(g.dy),
      }),
    [index, onStart, onMove, onEnd],
  );

  const handle = (
    <View
      {...responder.panHandlers}
      hitSlop={8}
      accessibilityLabel="Reorder"
      style={[{ width: 32, alignSelf: 'stretch', alignItems: 'center', justifyContent: 'center' }, userSelect('none')]}
    >
      <Icon name="reorder-three" size={22} color={C.tertiary} />
    </View>
  );

  return <>{children(handle)}</>;
}
