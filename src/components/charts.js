/* SVG-графики: кольцо прогресса, столбцы, линия веса */
import React from 'react';
import { View } from 'react-native';
import Svg, { Circle, Defs, G, LinearGradient, Polygon, Polyline, Rect, Stop, Text as SvgText } from 'react-native-svg';
import { useStore } from '../store';

export function Ring({ pct, size = 130, stroke = 11, children }) {
  const { palette } = useStore();
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const off = c * (1 - Math.max(0, Math.min(1, pct)));
  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size} style={{ transform: [{ rotate: '-90deg' }] }}>
        <Defs>
          <LinearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={palette.grad[0]} />
            <Stop offset="1" stopColor={palette.grad[1]} />
          </LinearGradient>
        </Defs>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={palette.card2} strokeWidth={stroke} fill="none" />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke="url(#ringGrad)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={off}
          fill="none"
        />
      </Svg>
      <View style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' }}>
        {children}
      </View>
    </View>
  );
}

export function Bars({ labels, values, target, height = 170 }) {
  const { palette } = useStore();
  const W = 320;
  const H = height;
  const pad = { l: 8, r: 8, t: 14, b: 22 };
  const max = Math.max(...values, target || 0, 1) * 1.15;
  const bw = (W - pad.l - pad.r) / values.length;
  const bars = values.map((v, i) => {
    const bh = Math.max(2, (v / max) * (H - pad.t - pad.b));
    return { x: pad.l + i * bw + bw * 0.22, w: bw * 0.56, y: H - pad.b - bh, h: bh };
  });
  const ty = target ? H - pad.b - (target / max) * (H - pad.t - pad.b) : 0;
  return (
    <View>
      <Svg width="100%" height={H} viewBox={`0 0 ${W} ${H}`}>
        <Defs>
          <LinearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={palette.grad[0]} />
            <Stop offset="1" stopColor={palette.grad[1]} />
          </LinearGradient>
        </Defs>
        <Rect x={pad.l} y={H - pad.b} width={W - pad.l - pad.r} height="1" fill={palette.line} />
        {target ? (
          <>
            <Rect x={pad.l} y={ty} width={W - pad.l - pad.r} height="1.5" fill={palette.ac2} strokeDasharray="5 4" />
            <SvgText x={W - pad.r - 2} y={ty - 4} fontSize="9" fill={palette.ac2} textAnchor="end">
              цель {Math.round(target)}
            </SvgText>
          </>
        ) : null}
        {bars.map((b, i) => (
          <Rect key={i} x={b.x} y={b.y} width={b.w} height={b.h} rx="4" fill={values[i] > 0 ? 'url(#barGrad)' : palette.line} />
        ))}
        <G>
          {labels.map((l, i) =>
            i % Math.max(1, Math.ceil(labels.length / 8)) === 0 ? (
              <SvgText key={i} x={pad.l + i * bw + bw / 2} y={H - 8} fontSize="9" fill={palette.mut} textAnchor="middle">
                {l}
              </SvgText>
            ) : null
          )}
        </G>
      </Svg>
    </View>
  );
}

export function LineChart({ labels, values, height = 190 }) {
  const { palette } = useStore();
  const W = 320;
  const H = height;
  const pad = { l: 10, r: 10, t: 16, b: 22 };
  const pts = values.map((v, i) => ({ v, l: labels[i], x: pad.l + (i / Math.max(1, values.length - 1)) * (W - pad.l - pad.r) }));
  const data = pts.filter((p) => p.v > 0);
  if (data.length < 1) return null;
  let min = Math.min(...data.map((p) => p.v));
  let max = Math.max(...data.map((p) => p.v));
  if (min === max) { min -= 1; max += 1; }
  const py = (v) => H - pad.b - ((v - min) / (max - min || 1)) * (H - pad.t - pad.b);
  const poly = data.map((p) => p.x + ',' + py(p.v)).join(' ');
  const area = data.map((p) => p.x + ',' + py(p.v)).join(' ') + ` ${data[data.length - 1].x},${H - pad.b} ${data[0].x},${H - pad.b}`;
  return (
    <Svg width="100%" height={H} viewBox={`0 0 ${W} ${H}`}>
      <Defs>
        <LinearGradient id="lineGrad" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={palette.grad[0]} stopOpacity="0.3" />
          <Stop offset="1" stopColor={palette.grad[0]} stopOpacity="0" />
        </LinearGradient>
      </Defs>
      <Rect x={pad.l} y={H - pad.b} width={W - pad.l - pad.r} height="1" fill={palette.line} />
      <Polygon points={area} fill="url(#lineGrad)" />
      <Polyline points={poly} fill="none" stroke={palette.ac} strokeWidth="2.4" strokeLinejoin="round" />
      {data.map((p, i) => (
        <Circle key={i} cx={p.x} cy={py(p.v)} r="3.2" fill={palette.card} stroke={palette.ac} strokeWidth="2" />
      ))}
      {labels.map((l, i) =>
        i % Math.max(1, Math.ceil(labels.length / 8)) === 0 ? (
          <SvgText key={i} x={pts[i].x} y={H - 8} fontSize="9" fill={palette.mut} textAnchor="middle">
            {l}
          </SvgText>
        ) : null
      )}
    </Svg>
  );
}
