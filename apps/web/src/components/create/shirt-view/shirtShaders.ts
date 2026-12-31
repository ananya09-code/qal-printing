export const vertexShader = `
attribute vec3 position;
attribute vec3 normal;
attribute vec3 photo;
uniform mat3 turn;
uniform vec3 scale;
varying vec3 vNormal;
varying vec3 vPhoto;

void main() {
  vec3 p = turn * position;
  vNormal = turn * normal;
  vPhoto = photo;
  float w = 1.0 - p.z / scale.z;
  gl_Position = vec4(p.x * scale.x, p.y * scale.y, -p.z * 0.3 * w, w);
}`;

// Lights the cloth and lays the print on it. vPhoto.z is 0 on the front,
// 1 on the back and 2 on the dark sheet inside.
export const fragmentShader = `
precision highp float;
varying vec3 vNormal;
varying vec3 vPhoto;
uniform sampler2D frontPhoto, backPhoto, frontPrint, backPrint;
uniform float isBlack;

void main() {
  vec2 at = vPhoto.xy;
  if (vPhoto.z > 1.5) {
    gl_FragColor = vec4(texture2D(frontPhoto, at).rgb * 0.4, 1.0);
    return;
  }

  bool isFront = vPhoto.z < 0.5;
  vec3 n = normalize(vNormal);
  vec3 cloth = isFront
    ? texture2D(frontPhoto, at).rgb
    : texture2D(backPhoto, at).rgb;

  // The inside of the shirt, seen through the neck and the sleeves
  if (gl_FrontFacing == isFront && n.z < 0.05) {
    vec3 collar = texture2D(frontPhoto, vec2(1.0 - at.x, at.y)).rgb;
    float isCollar = isFront ? 0.0 : 1.0 - smoothstep(0.16, 0.21, at.y);
    float facing = smoothstep(0.08, 0.5, -n.z);
    vec3 inside = mix(cloth * 0.5, collar * 0.95, isCollar);
    inside *= 0.7 + 0.3 * clamp(-n.z, 0.0, 1.0);
    gl_FragColor =
      vec4(mix(cloth * 0.72, inside, max(facing, isCollar)), 1.0);
    return;
  }

  float light = max(dot(n, normalize(vec3(-0.42, 0.5, 0.78))), 0.0);
  vec4 print = isFront ? texture2D(frontPrint, at) : texture2D(backPrint, at);
  vec3 color;
  if (isBlack > 0.5) {
    float rim = pow(1.0 - clamp(n.z, 0.0, 1.0), 2.0);
    color = cloth * (0.5 + 0.64 * light) * 1.15;
    color += vec3(0.055, 0.056, 0.06) * rim * (0.5 + light);
    color = color * (1.0 - print.a) + print.rgb * (0.42 + 0.66 * light);
  } else {
    // The folds in the white cloth also show through the print.
    float folds = clamp(dot(cloth, vec3(0.333)) / 0.93, 0.6, 1.05);
    color = cloth * (0.63 + 0.47 * light);
    color = color * (1.0 - print.a) + print.rgb * (0.45 + 0.63 * light) * folds;
  }
  gl_FragColor = vec4(color, 1.0);
}`;
