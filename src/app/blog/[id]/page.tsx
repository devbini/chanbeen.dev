import { notFound } from 'next/navigation';
import { getPostData, PostContentData } from '@/lib/posts';
import { blogShareCoverUrl, getPostThumbnail } from '@/lib/post-display';
import ClientPage from './ClientPage';
import { unified } from 'unified';
import rehypeParse from 'rehype-parse';
import { visit } from 'unist-util-visit';

export async function generateStaticParams() {
    const fs = require('fs');
    const path = require('path');
    const matter = require('gray-matter');

    const postsDirectory = path.join(process.cwd(), 'posts');
    const fileNames = fs.readdirSync(postsDirectory);

    return fileNames.map((fileName: string) => {
        const fullPath = path.join(postsDirectory, fileName);
        const fileContents = fs.readFileSync(fullPath, 'utf8');
        const matterResult = matter(fileContents);
        return { id: matterResult.data.id.toString() };
    });
}

export async function generateMetadata({ params }: { params: { id: string } }) {
    const postData: PostContentData | null = await getPostData(params.id);

    if (!postData) {
        notFound();
    }

    const shareImage = new URL(
        getPostThumbnail(postData.thumbnail) ?? blogShareCoverUrl,
        'https://chanbeen.com',
    ).href;

    return {
        title: `${postData.title} | 찬빈.com`,
        description: `[찬빈.com] ${postData.excerpt}`,
        openGraph: {
            title: postData.title,
            description: `[찬빈.com] ${postData.excerpt}`,
            images: [
                {
                    url: shareImage,
                    width: 1200,
                    height: 630,
                    alt: postData.title,
                },
            ],
            type: 'article',
            locale: 'ko_KR',
        },
        twitter: {
            card: 'summary_large_image',
            title: postData.title,
            description: `[찬빈.com] ${postData.excerpt}`,
            images: [shareImage],
        },
    };
}

export default async function BlogPostPage({ params }: { params: { id: string } }) {
    const postData: PostContentData | null = await getPostData(params.id);

    if (!postData) {
        notFound();
    }

    const headings: { id: string; text: string; level: number }[] = [];

    const tree = unified().use(rehypeParse, { fragment: true }).parse(postData.contentHtml);
    visit(tree, 'element', (node) => {
        const id = node.properties.id;
        if ((node.tagName !== 'h2' && node.tagName !== 'h3') || typeof id !== 'string') return;

        const text: string[] = [];
        visit(node, 'text', (child) => {
            text.push(child.value);
        });
        headings.push({ id, text: text.join(''), level: Number(node.tagName[1]) });
    });

    return <ClientPage postData={postData} headings={headings} />;
}
