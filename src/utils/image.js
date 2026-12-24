// 压缩图片后再上传，减少隐私暴露面、流量与超时风险。
export function compressImage(file, { maxSize = 1280, quality = 0.82 } = {}) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('图片读取失败，请换一张图片重试。'))
    reader.onload = () => {
      const image = new Image()
      image.onerror = () => reject(new Error('图片格式无法解析，请使用 JPG、PNG 或 WebP。'))
      image.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(image.width, image.height))
        const width = Math.max(1, Math.round(image.width * scale))
        const height = Math.max(1, Math.round(image.height * scale))
        const canvas = document.createElement('canvas')
        canvas.width = width
        canvas.height = height
        const context = canvas.getContext('2d')
        if (!context) {
          resolve({ dataUrl: reader.result, width: image.width, height: image.height, originalSize: file.size })
          return
        }
        context.drawImage(image, 0, 0, width, height)
        const isPng = /png/i.test(file.type)
        const dataUrl = canvas.toDataURL(isPng ? 'image/png' : 'image/jpeg', quality)
        resolve({ dataUrl, width, height, originalSize: file.size })
      }
      image.src = reader.result
    }
    reader.readAsDataURL(file)
  })
}
