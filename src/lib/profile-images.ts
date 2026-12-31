const imageBaseUrl = (process.env.NEXT_PUBLIC_IMAGE_BASE_URL ?? '').replace(/\/+$/, '');

export const profileImages = {
    home: `${imageBaseUrl}/profile-hero-original.webp`,
    about: `${imageBaseUrl}/profile-about-portrait.jpg`,
};
