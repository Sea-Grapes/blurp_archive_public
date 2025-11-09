varying vec3 vNormal;
varying vec3 vPos;
void main() {
  vNormal = normalize(normalMatrix * normal);
  vPos = (modelMatrix * vec4(position, 1.0)).xyz;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}

// @fragment
uniform vec3 lightDir;
uniform float floorY;
uniform vec3 baseColor;
uniform vec3 shadowColor;
varying vec3 vNormal;
varying vec3 vPos;

void main() {
  vec3 n = normalize(vNormal);
  vec3 l = normalize(lightDir);

  // soft diffuse
  float NdotL = dot(n, l);
  float diffuse = smoothstep(-0.4, 1.0, NdotL);

  // bounce from floor
  float bounce = max(dot(n, vec3(0.0, -1.0, 0.0)), 0.0);
  float dist = clamp((vPos.y - floorY) * 0.5, 0.0, 1.0);
  float bounceLight = bounce * (1.0 - dist);

  // mix in blue shadow tone (you can feed real shadow maps here too)
  vec3 color = baseColor * (diffuse + bounceLight);
  vec3 blueish = color * shadowColor;
  color = mix(color, blueish, 0.3); // fake shadow blend

  gl_FragColor = vec4(color, 1.0);
}