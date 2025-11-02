varying vec3 vPositionW;
void main() {
  vPositionW = (modelMatrix * vec4(position, 1.0)).xyz;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}

// @fragment
varying vec3 vPositionW;
uniform vec3 uTop;
uniform vec3 uMid;
uniform vec3 uEnd;

void main() {
  vec3 sandColor = vec3(0.76, 0.7, 0.5);
  // vec3 grassColor = vec3(0.1, 0.6, 0.2);
  vec3 waterColor = vec3(0.2, 0.68, 1.0);

  float h = vPositionW.y;

  // water: 0.0 → 0.3
  float waterFactor = smoothstep(0.0, 0.25, h);
  vec3 color = mix(uEnd, uMid, waterFactor);

  // grass: 0.4 → 0.8
  float grassFactor = smoothstep(0.4, 0.8, h);
  color = mix(color, uTop, grassFactor);

  gl_FragColor = vec4(color, 1.0);
}
