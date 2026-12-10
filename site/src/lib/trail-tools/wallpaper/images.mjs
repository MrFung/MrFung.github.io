export function bindImageInput(input, status, clear, refresh) {
  let image = null;
  let version = 0;
  let pending = false;

  function setImage(next) {
    image = next;
    clear.hidden = !image;
  }

  clear.onclick = () => {
    version += 1;
    pending = false;
    input.value = '';
    setImage(null);
    status.textContent = '已移除图片。';
    refresh();
  };

  input.onchange = async () => {
    const file = input.files[0];
    if (!file) return;
    const request = ++version;
    pending = true;
    status.textContent = '正在读取图片。';
    refresh();
    let url;
    try {
      if (file.size > 30 * 1024 * 1024) throw new Error('请用 30 MB 以内的图片。');
      const next = new Image();
      url = URL.createObjectURL(file);
      next.src = url;
      await next.decode();
      if (request !== version) return;
      setImage(next);
      status.textContent = '已读取 ' + file.name + '。';
    } catch {
      if (request !== version) return;
      input.value = '';
      status.textContent = '无法读取图片。请选择 30 MB 以内的 PNG、JPEG 或 WebP。';
      if (image) status.textContent += '预览保留上一次有效图片。';
    } finally {
      if (url) URL.revokeObjectURL(url);
      if (request === version) {
        pending = false;
        refresh();
      }
    }
  };

  return {
    get image() {
      return image;
    },
    get pending() {
      return pending;
    },
  };
}
