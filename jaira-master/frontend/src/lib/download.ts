export async function downloadUrl(url: string, filename: string) {
  const response = await fetch(url)
  if (!response.ok) {
    throw new Error('Could not download file')
  }

  const blob = await response.blob()
  const objectUrl = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = objectUrl
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(objectUrl)
}
