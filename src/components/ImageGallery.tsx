import { useState } from 'react'

export function ImageGallery({ images, title }: { images: string[]; title: string }) {
  const [selected, setSelected] = useState(0)

  return (
    <div className="gallery">
      <img className="gallery-main" src={images[selected]} alt={title} width="600" height="600" />
      {images.length > 1 && (
        <div className="thumbnails">
          {images.map((image, index) => (
            <button
              key={image}
              type="button"
              aria-label={`Show image ${index + 1}`}
              aria-pressed={index === selected}
              onClick={() => setSelected(index)}
            >
              <img src={image} alt="" width="72" height="72" />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
