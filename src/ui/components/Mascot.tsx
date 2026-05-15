import { useEffect } from 'react';
import Svg, { Circle, Ellipse, Path } from 'react-native-svg';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { useTheme } from '@/ui/theme/useTheme';

type MascotProps = {
  size?: number;
  /** Nhún nhẹ liên tục (trang chủ, onboarding) */
  bob?: boolean;
};

/**
 * Linh vật MV — cú cầm sách (Lex), vẽ bằng SVG theo palette theme.
 */
export function Mascot({ size = 112, bob = true }: MascotProps) {
  const { colors } = useTheme();
  const offset = useSharedValue(0);

  useEffect(() => {
    if (!bob) {
      offset.value = 0;
      return;
    }
    offset.value = withRepeat(
      withSequence(
        withTiming(-6, { duration: 850, easing: Easing.inOut(Easing.quad) }),
        withTiming(0, { duration: 850, easing: Easing.inOut(Easing.quad) }),
      ),
      -1,
      false,
    );
  }, [bob, offset]);

  const bobStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: offset.value }],
  }));

  const h = size * 1.05;
  const book = colors.bgElevated;
  const spine = colors.border;
  const body = colors.primary;
  const belly = colors.primarySoft;
  const eyeWhite = colors.bgElevated;
  const pupil = colors.fg;
  const beak = colors.warning;

  return (
    <Animated.View style={[{ width: size, height: h, alignItems: 'center', justifyContent: 'center' }, bobStyle]}>
      <Svg width={size} height={h} viewBox="0 0 100 105" accessibilityLabel="Linh vật MV">
        <Path d="M18 80 L82 80 L78 98 L22 98 Z" fill={book} stroke={spine} strokeWidth={1.2} />
        <Path d="M49 80 L51 80 L51 98 L49 98 Z" fill={spine} opacity={0.35} />
        <Ellipse cx={50} cy={52} rx={30} ry={28} fill={body} />
        <Ellipse cx={50} cy={58} rx={17} ry={15} fill={belly} />
        <Path d="M26 34 L22 16 L38 28 Z" fill={body} />
        <Path d="M74 34 L78 16 L62 28 Z" fill={body} />
        <Circle cx={36} cy={44} r={13} fill={eyeWhite} />
        <Circle cx={64} cy={44} r={13} fill={eyeWhite} />
        <Circle cx={38} cy={44} r={5} fill={pupil} />
        <Circle cx={62} cy={44} r={5} fill={pupil} />
        <Path d="M46 56 L50 63 L54 56 Z" fill={beak} />
        <Path d="M44 68 Q50 72 56 68" stroke={spine} strokeWidth={1.5} fill="none" opacity={0.5} />
      </Svg>
    </Animated.View>
  );
}
