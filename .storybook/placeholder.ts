/** Story 用の画像。外部の画像に頼ると、VRT が相手側の変化や通信の失敗で崩れるため */
export function placeholder(label = "", size = 128) {
  const hue = [...label].reduce((sum, char) => sum + char.charCodeAt(0), 0) % 360;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><rect width="100%" height="100%" fill="hsl(${hue} 45% 75%)"/></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}
