import { ReactNode } from 'react';
import { View, ScrollView, type ViewProps } from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';
import Animated, { FadeIn } from 'react-native-reanimated';
import { cssInterop } from 'nativewind';

cssInterop(View, { className: 'style' });
cssInterop(ScrollView, { className: 'style' });
cssInterop(SafeAreaView, { className: 'style' });
cssInterop(Animated.View, { className: 'style' });

type ScreenProps = ViewProps & {
  children: ReactNode;
  scroll?: boolean;
  padded?: boolean;
  edges?: readonly Edge[];
  contentClassName?: string;
};

export function Screen({
  children,
  scroll = false,
  padded = true,
  edges = ['top', 'bottom'],
  className,
  contentClassName,
  ...rest
}: ScreenProps) {
  const padCls = padded ? 'px-5 py-4' : '';
  if (scroll) {
    return (
      <SafeAreaView edges={edges} className={`flex-1 bg-bg ${className ?? ''}`}>
        <Animated.View entering={FadeIn.duration(260)} className="flex-1">
          <ScrollView
            {...rest}
            className="flex-1"
            contentContainerStyle={{ paddingHorizontal: padded ? 20 : 0, paddingVertical: padded ? 16 : 0 }}
          >
            <View className={contentClassName ?? ''}>{children}</View>
          </ScrollView>
        </Animated.View>
      </SafeAreaView>
    );
  }
  return (
    <SafeAreaView edges={edges} className={`flex-1 bg-bg ${className ?? ''}`}>
      <Animated.View entering={FadeIn.duration(260)} className={`flex-1 ${padCls} ${contentClassName ?? ''}`} {...rest}>
        {children}
      </Animated.View>
    </SafeAreaView>
  );
}
