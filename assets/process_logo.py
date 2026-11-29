#!/usr/bin/env python3
"""
Process logo-source.png to create:
- assets/logo.png: 256x256 square crop centered on face/shoulders, circular mask
- favicon.png: 64x64 (tighter crop on face)
- favicon.ico: 16/32/48 sizes (tighter crop on face)
All files under 50KB.
"""
from PIL import Image, ImageOps, ImageEnhance
import os

def create_circular_mask(size):
    """Create a circular mask for the given size."""
    mask = Image.new('L', (size, size), 0)
    from PIL import ImageDraw
    draw = ImageDraw.Draw(mask)
    draw.ellipse((0, 0, size, size), fill=255)
    return mask

def process_logo():
    # Load source image
    source_path = "logo-source.png"
    img = Image.open(source_path)
    print(f"Original image size: {img.size}, mode: {img.mode}")

    # Convert to RGBA if not already
    if img.mode != 'RGBA':
        img = img.convert('RGBA')

    # Get image dimensions
    width, height = img.size

    # Determine crop area - centered on face/shoulders
    # For a portrait, we want to crop a square from the center
    # Use the shorter dimension as the crop size
    crop_size = min(width, height)

    # Center crop
    left = (width - crop_size) // 2
    top = (height - crop_size) // 2
    right = left + crop_size
    bottom = top + crop_size

    print(f"Crop box: ({left}, {top}, {right}, {bottom})")

    # Crop to square
    square_img = img.crop((left, top, right, bottom))

    # Create logo.png (256x256 with circular mask)
    logo_256 = square_img.resize((256, 256), Image.Resampling.LANCZOS)
    mask_256 = create_circular_mask(256)
    logo_256.putalpha(mask_256)

    # Try different optimization strategies to get under 50KB
    def save_optimized(img, path, max_size=50000):
        # Try palette mode with transparency - need to convert to RGBA first then save
        img_p = img.convert('P', palette=Image.ADAPTIVE, colors=256)
        # Convert back to RGBA to preserve alpha properly
        img_rgba = img_p.convert('RGBA')
        img_rgba.save(path, "PNG", optimize=True, compress_level=9)
        size = os.path.getsize(path)
        if size <= max_size:
            return size

        # Try fewer colors
        for colors in [128, 64, 32]:
            img_p = img.convert('P', palette=Image.ADAPTIVE, colors=colors)
            img_rgba = img_p.convert('RGBA')
            img_rgba.save(path, "PNG", optimize=True, compress_level=9)
            size = os.path.getsize(path)
            if size <= max_size:
                return size

        # Try reducing dimensions slightly
        for dim in [240, 224, 208, 192]:
            small = img.resize((dim, dim), Image.Resampling.LANCZOS)
            small.putalpha(create_circular_mask(dim))
            small_p = small.convert('P', palette=Image.ADAPTIVE, colors=256)
            small_rgba = small_p.convert('RGBA')
            small_rgba.save(path, "PNG", optimize=True, compress_level=9)
            size = os.path.getsize(path)
            if size <= max_size:
                return size

        # Last resort: just save with max compression
        img.save(path, "PNG", optimize=True, compress_level=9)
        return os.path.getsize(path)

    logo_size = save_optimized(logo_256, "logo.png")
    print(f"Created logo.png: {logo_size} bytes")

    # For favicon, crop tighter on the face (upper portion)
    # Face is typically in the upper 60% of a portrait
    face_crop_height = int(crop_size * 0.7)
    face_top = top + int(crop_size * 0.1)  # Start a bit lower to center on face
    face_bottom = face_top + face_crop_height
    face_left = left
    face_right = right

    # Make it square by using the face crop height as width too, centered
    face_crop_size = face_crop_height
    face_left = (width - face_crop_size) // 2
    face_right = face_left + face_crop_size

    print(f"Face crop box: ({face_left}, {face_top}, {face_right}, {face_bottom})")

    face_img = img.crop((face_left, face_top, face_right, face_bottom))

    # Create favicon.png (64x64 with circular mask)
    favicon_64 = face_img.resize((64, 64), Image.Resampling.LANCZOS)

    # Increase contrast slightly for small sizes
    enhancer = ImageEnhance.Contrast(favicon_64)
    favicon_64 = enhancer.enhance(1.15)

    mask_64 = create_circular_mask(64)
    favicon_64.putalpha(mask_64)
    favicon_64.save("../favicon.png", "PNG", optimize=True)
    print(f"Created favicon.png: {os.path.getsize('../favicon.png')} bytes")

    # Create favicon.ico with multiple sizes (16, 32, 48)
    # For ICO, we need to create multiple sizes
    sizes = [16, 32, 48]
    ico_images = []

    for size in sizes:
        fav = face_img.resize((size, size), Image.Resampling.LANCZOS)
        enhancer = ImageEnhance.Contrast(fav)
        fav = enhancer.enhance(1.2)  # More contrast for very small sizes

        mask = create_circular_mask(size)
        fav.putalpha(mask)
        ico_images.append(fav)

    # Save as ICO with multiple sizes
    favicon_64.save("../favicon.ico", format="ICO", append_images=ico_images)
    print(f"Created favicon.ico: {os.path.getsize('../favicon.ico')} bytes")

    print("\nAll assets created successfully!")

if __name__ == "__main__":
    os.chdir(os.path.dirname(os.path.abspath(__file__)))
    process_logo()