// Shared by the existing worker and main-thread CRT renderers.
export function createStillPortrait({ uniform, Vector2, vec2, vec3, mix, smoothstep, dot, texture, uv, loadTexture }) {
  const image = texture();
  const visible = uniform(0);
  const frameSize = uniform(new Vector2(1, 1));
  const frameOffset = uniform(new Vector2(0, 0));
  const cropScale = uniform(new Vector2(1, 1));
  const viewportHeight = uniform(1);
  let loading;
  let loaded = false;
  let imageAspect = 1;

  function start() {
    loading ??= loadTexture('/hero-portrait.png').then(asset => {
      asset.colorSpace = 'srgb';
      image.value = asset;
      imageAspect = asset.image.width / asset.image.height;
      loaded = true;
    }).catch(error => console.error('Still portrait failed to load', error));
  }

  function update(width, height, active, phone) {
    visible.value = loaded ? 1 : 0;
    const frameWidth = phone ? 1 : Math.min(.72, height / width * 1.25);
    const frameHeight = phone ? .9 : 1;
    frameSize.value.set(frameWidth, frameHeight);
    frameOffset.value.set((1 - frameWidth) / 2, phone ? .05 : 0);
    const aspect = width * frameWidth / (height * frameHeight);
    // Graceful responsive framing: prevent excessive cropping of dove wings on mobile
    const rawScaleX = aspect / imageAspect;
    const scaleX = phone ? Math.max(.72, Math.min(1, rawScaleX * 1.35)) : Math.min(1, rawScaleX);
    const scaleY = Math.min(1, imageAspect / aspect);
    cropScale.value.set(scaleX, scaleY);
    viewportHeight.value = height;
  }

  function createPortalColorNode(coords) {
    const screen = coords ?? uv();
    const frame = screen.sub(frameOffset).div(frameSize);
    const centered = frame.sub(.5).mul(cropScale);
    // Correct upright orientation: hair at top (V=1), shirt at bottom (V=0)
    const photoUv = vec2(centered.x.add(.5), centered.y.add(.5));
    const pixel = image.sample(photoUv).level(0);
    const inside = photoUv.x.greaterThanEqual(0).and(photoUv.x.lessThanEqual(1))
      .and(photoUv.y.greaterThanEqual(0)).and(photoUv.y.lessThanEqual(1));
    const alpha = inside.select(pixel.a.mul(visible), 0);
    // Sample texture directly in linear working color space to match original vibrant painting
    const authenticRgb = pixel.rgb;
    return mix(vec3(0, 0, 0), authenticRgb, alpha);
  }

  function sample() {
    return { rgb: vec3(0, 0, 0), alpha: uniform(0) };
  }

  function signal(background) {
    return background;
  }

  function linearColor(background) {
    return background;
  }

  return { start, update, signal, linearColor, createPortalColorNode };
}
