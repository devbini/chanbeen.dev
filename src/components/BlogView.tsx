'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { Post } from '@/lib/posts';
import { getPostCategoryLabel, getPostThumbnail, postCategories } from '@/lib/post-display';
import styles from './BlogView.module.css';

const ITEMS_PER_PAGE = 10;

interface BlogViewProps {
    posts: Post[];
    currentCategory: string;
}

export default function BlogView({ posts, currentCategory }: BlogViewProps) {
    const category = currentCategory.trim().toLowerCase();
    const [pagination, setPagination] = useState({ category, page: 1 });
    const page = pagination.category === category ? pagination.page : 1;
    const filteredPosts =
        category === 'all'
            ? posts
            : posts.filter((post) => post.category?.trim().toLowerCase() === category);
    const totalPages = Math.ceil(filteredPosts.length / ITEMS_PER_PAGE);
    const visiblePosts = filteredPosts.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE);

    function goToPage(nextPage: number) {
        setPagination({ category, page: nextPage });
        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        window.scrollTo({ top: 0, behavior: reduceMotion ? 'instant' : 'smooth' });
    }

    return (
        <main className="editorial-page">
            <header className={`editorial-masthead ${styles.masthead}`}>
                <h1>Blog</h1>
                <p>클라우드 인프라, 배포 자동화, 서비스 운영을 기록합니다.</p>
            </header>
            <div className={styles.archive}>
                <div className={styles.toolbar}>
                    <nav className={styles.categories} aria-label="글 카테고리">
                        {postCategories.map(({ value, label }) => (
                            <Link
                                key={value}
                                href={value === 'all' ? '/blog' : `/blog/category/${value}`}
                                aria-current={value === category ? 'page' : undefined}
                            >
                                {label}
                            </Link>
                        ))}
                    </nav>
                    <p className={styles.count}>
                        {filteredPosts.length} {filteredPosts.length === 1 ? 'post' : 'posts'}
                    </p>
                </div>

                {visiblePosts.length ? (
                    <ul className={styles.posts} key={`${category}-${page}`}>
                        {visiblePosts.map((post, index) => {
                            const thumbnail = getPostThumbnail(post.thumbnail);
                            return (
                                <li
                                    key={post.id}
                                    className={
                                        index === 0 && page === 1 ? styles.featured : undefined
                                    }
                                >
                                    <Link className={styles.card} href={`/blog/${post.id}`}>
                                        {thumbnail && (
                                            <div className={styles.cover}>
                                                <Image src={thumbnail} fill alt="" unoptimized />
                                            </div>
                                        )}
                                        <div className={styles.copy}>
                                            <div className={styles.meta}>
                                                <span>{getPostCategoryLabel(post.category)}</span>
                                                <time dateTime={post.date}>{post.date}</time>
                                            </div>
                                            <h2>{post.title}</h2>
                                            {post.excerpt && <p>{post.excerpt}</p>}
                                        </div>
                                    </Link>
                                </li>
                            );
                        })}
                    </ul>
                ) : (
                    <p className={styles.empty}>이 카테고리에 작성된 글이 없습니다.</p>
                )}

                {totalPages > 1 && (
                    <nav className={styles.pagination} aria-label="글 목록 페이지">
                        <button
                            type="button"
                            onClick={() => goToPage(page - 1)}
                            disabled={page === 1}
                            aria-label="이전 페이지"
                        >
                            <ChevronLeft size={18} aria-hidden="true" />
                        </button>
                        {Array.from({ length: totalPages }, (_, index) => index + 1).map(
                            (pageNumber) => (
                                <button
                                    key={pageNumber}
                                    type="button"
                                    aria-current={page === pageNumber ? 'page' : undefined}
                                    aria-label={`${pageNumber} 페이지`}
                                    onClick={() => goToPage(pageNumber)}
                                >
                                    {pageNumber}
                                </button>
                            ),
                        )}
                        <button
                            type="button"
                            onClick={() => goToPage(page + 1)}
                            disabled={page === totalPages}
                            aria-label="다음 페이지"
                        >
                            <ChevronRight size={18} aria-hidden="true" />
                        </button>
                    </nav>
                )}
            </div>
        </main>
    );
}
