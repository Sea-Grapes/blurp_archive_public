export function splitShader(string) {
  let parts = string.split(/\/\/\s*@fragment/)

  return {
    vertexShader: parts[0],
    fragmentShader: parts[1],
  }
}