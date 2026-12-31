export const postCategories = [
    { value: 'all', label: 'All' },
    { value: 'devops', label: 'DevOps' },
    { value: 'backend', label: 'Backend' },
    { value: 'frontend', label: 'Frontend' },
    { value: 'essay', label: 'Essay' },
] as const;

export function getPostCategoryLabel(category: string) {
    const value = category?.trim().toLowerCase();
    return postCategories.find((item) => item.value === value)?.label ?? category;
}

export const blogShareCoverUrl = `${(process.env.NEXT_PUBLIC_IMAGE_BASE_URL ?? '').replace(/\/+$/, '') || 'https://chanbeen.com'}/blog_shared_cover.png`;

export function getPostThumbnail(thumbnail?: string) {
    if (thumbnail?.startsWith('/post-covers/')) return thumbnail;

    const base = (process.env.NEXT_PUBLIC_IMAGE_BASE_URL ?? '').replace(/\/$/, '');
    return thumbnail?.startsWith('/') ? base + thumbnail : thumbnail;
}
