/**
 * Postora app icon – matches public/favicon.svg.
 * Dark rounded square, white "P", indigo dot.
 */
import React from 'react';
import { View } from 'react-native';
import Svg, { Rect, G, Circle, Text as SvgText } from 'react-native-svg';

const VIEW_BOX = 32;
const BG = '#2D3142';
const ACCENT = '#6366F1';

export interface PostoraIconProps {
  size?: number;
  /** Optional wrapper style (e.g. margin) */
  style?: object;
}

export default function PostoraIcon({ size = 32, style }: PostoraIconProps) {
  return (
    <View style={[{ width: size, height: size, alignSelf: 'center' }, style]}>
      <Svg width={size} height={size} viewBox={`0 0 ${VIEW_BOX} ${VIEW_BOX}`} fill="none">
        <Rect width={VIEW_BOX} height={VIEW_BOX} rx={6} fill={BG} />
        <G translateX={VIEW_BOX / 2} translateY={VIEW_BOX / 2}>
          <SvgText
            x={0}
            y={0}
            textAnchor="middle"
            fill="white"
            fontSize={15}
            fontWeight="700"
            fontFamily="system-ui, sans-serif"
          >
            P
          </SvgText>
          <Circle cx={3.5} cy={4} r={2.5} fill={ACCENT} />
        </G>
      </Svg>
    </View>
  );
}
