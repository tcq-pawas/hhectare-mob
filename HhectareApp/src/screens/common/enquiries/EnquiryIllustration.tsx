import React from 'react';
import Svg, { Circle, Path, G, Rect } from 'react-native-svg';
import { colors } from '../../../theme';

export function EnquiryIllustration() {
  return (
    <Svg width="100%" height={176} viewBox="0 0 300 176" accessible={false}>
      <Circle cx="150" cy="90" r="80" fill="#E5EDE3" />
      <Circle cx="213" cy="64" r="23" fill="#F0CD79" />
      <Path
        d="M14 131 Q77 70 150 112 T286 131 Q230 155 150 155 T14 131"
        fill="#BDD5B8"
      />
      <Path
        d="M37 141 Q150 130 201 100 Q241 77 286 131 Q169 172 37 141"
        fill="#80AA8B"
      />
      <Path
        d="M15 131 Q87 98 168 136 Q195 149 246 143 Q120 173 15 131"
        fill="#3E805E"
      />
      <Path
        d="M150 120 Q118 133 155 140 Q189 147 159 154 L133 154 Q168 148 136 142 Q99 134 150 120"
        fill="#FFF1C7"
      />
      <G fill={colors.primaryLight}>
        <Path d="M44 130 V103 Q30 104 39 76 Q46 56 52 76 Q63 105 48 103 V129Z" />
        <Path d="M251 137 V113 Q238 113 247 88 Q253 70 259 88 Q268 113 255 113 V137Z" />
      </G>
      <G fill="none" stroke="#58836B" strokeWidth="1.8" strokeLinecap="round">
        <Path d="M60 44 Q65 43 68 48 Q71 43 76 44 M77 28 Q81 27 84 31 Q87 27 91 28" />
      </G>
      <Path
        d="M108 32 H166 Q180 32 180 46 V78 Q180 92 166 92 H132 L107 108 V92 Q93 92 93 78 V46 Q93 32 108 32"
        fill={colors.primary}
      />
      <G fill="#FFF">
        <Rect x="109" y="51" width="53" height="5" rx="2.5" />
        <Rect x="109" y="65" width="31" height="5" rx="2.5" />
      </G>
      <Path
        d="M164 69 H204 Q216 69 216 81 V101 Q216 113 204 113 V126 L185 113 H164 Q152 113 152 101 V81 Q152 69 164 69"
        fill="#fff"
        stroke="#D0DECC"
        strokeWidth="1.5"
      />
      {[171, 184, 197].map(x => (
        <Circle key={x} cx={x} cy="91" r="3.5" fill={colors.primaryLight} />
      ))}
    </Svg>
  );
}
