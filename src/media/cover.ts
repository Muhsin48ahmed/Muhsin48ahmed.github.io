// Keep a small, immediately decodable image in the app bundle. The original
// remains the desktop source and the mobile movie can load independently.
const covers = import.meta.glob<string>('./covers/*.webp', {
  eager: true,
  query: '?inline',
  import: 'default',
})

function coverSource(path: string) {
  const name = path.split('/').pop()?.split('.')[0]
  return covers['./covers/' + name + '.webp']
}

export function previewImage(path: string) {
  const small = coverSource(path)
  if (!small) return { src: path }
  return {
    src: path,
    srcSet: window.matchMedia?.('(max-width: 800px)').matches ? small + ' 1x' : undefined,
    onError: ({ currentTarget }: { currentTarget: HTMLImageElement }) => {
      if (currentTarget.src !== small) currentTarget.src = small
    },
  }
}
