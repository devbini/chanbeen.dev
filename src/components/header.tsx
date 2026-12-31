'use client';

import styled from 'styled-components';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { FaReact, FaCloud, FaCoffee, FaPenNib } from 'react-icons/fa';
import { Github, Linkedin, Terminal, Camera, Menu, X } from 'lucide-react';

const mobileLinks = [
    { href: '/', label: 'Home' },
    { href: '/blog', label: 'Blog' },
    { href: '/about', label: 'About' },
];

const categoryLinks = [
    { href: '/blog/category/devops', label: 'DevOps & Cloud', icon: FaCloud },
    { href: '/blog/category/backend', label: 'Backend & Java', icon: FaCoffee },
    { href: '/blog/category/frontend', label: 'Frontend', icon: FaReact },
    { href: '/blog/category/essay', label: 'Essay', icon: FaPenNib },
];

export default function Header() {
    const pathname = usePathname();
    const [mobileOpen, setMobileOpen] = useState(false);
    const headerRef = useRef<HTMLElement>(null);
    const menuButtonRef = useRef<HTMLButtonElement>(null);

    useEffect(() => {
        setMobileOpen(false);
    }, [pathname]);

    useEffect(() => {
        if (!mobileOpen) return;

        const closeOnOutsideClick = (event: PointerEvent) => {
            if (event.target instanceof Node && !headerRef.current?.contains(event.target)) {
                setMobileOpen(false);
            }
        };
        const closeOnEscape = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                setMobileOpen(false);
                menuButtonRef.current?.focus();
            }
        };
        const desktop = window.matchMedia('(min-width: 768px)');
        const closeOnDesktop = () => {
            if (desktop.matches) setMobileOpen(false);
        };
        document.addEventListener('pointerdown', closeOnOutsideClick);
        document.addEventListener('keydown', closeOnEscape);
        desktop.addEventListener('change', closeOnDesktop);
        return () => {
            document.removeEventListener('pointerdown', closeOnOutsideClick);
            document.removeEventListener('keydown', closeOnEscape);
            desktop.removeEventListener('change', closeOnDesktop);
        };
    }, [mobileOpen]);

    return (
        <HeaderWrapper
            ref={headerRef}
            onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget)) setMobileOpen(false);
            }}
        >
            <NavContainer>
                <LogoLink href="/">
                    <Terminal size={20} className="icon" />
                    <span>CHANBEEN.COM</span>
                </LogoLink>

                <NavMenu aria-label="주 메뉴">
                    <NavItem href="/" aria-current={pathname === '/' ? 'page' : undefined}>
                        Home
                    </NavItem>
                    <DropdownWrapper>
                        <NavItem
                            href="/blog"
                            aria-current={
                                pathname === '/blog'
                                    ? 'page'
                                    : pathname.startsWith('/blog/')
                                      ? 'location'
                                      : undefined
                            }
                        >
                            Blog
                        </NavItem>
                        <DropdownContent data-blog-categories>
                            <DropdownBox>
                                {categoryLinks.map(({ href, label, icon: Icon }) => (
                                    <DropdownItem
                                        key={href}
                                        href={href}
                                        aria-current={pathname === href ? 'page' : undefined}
                                    >
                                        <Icon className="icon" aria-hidden="true" />
                                        <span>{label}</span>
                                    </DropdownItem>
                                ))}
                            </DropdownBox>
                        </DropdownContent>
                    </DropdownWrapper>
                    <NavItem
                        href="/about"
                        aria-current={pathname === '/about' ? 'page' : undefined}
                    >
                        About
                    </NavItem>
                </NavMenu>

                <SocialLinks>
                    <Link href="https://github.com/devbini" target="_blank" aria-label="GitHub">
                        <Github size={18} />
                    </Link>
                    <Link
                        href="https://linkedin.com/in/chanbeen"
                        target="_blank"
                        aria-label="LinkedIn"
                    >
                        <Linkedin size={18} />
                    </Link>
                    <GalleryLink
                        href="/photo"
                        aria-label="Gallery"
                        aria-current={pathname === '/photo' ? 'page' : undefined}
                    >
                        <Camera size={18} aria-hidden="true" />
                        <span aria-hidden="true">Gallery</span>
                    </GalleryLink>
                </SocialLinks>
                <MobileMenuButton
                    ref={menuButtonRef}
                    type="button"
                    aria-label={mobileOpen ? '메뉴 닫기' : '메뉴 열기'}
                    aria-expanded={mobileOpen}
                    aria-controls="mobile-navigation"
                    onClick={() => setMobileOpen((open) => !open)}
                >
                    {mobileOpen ? <X size={17} /> : <Menu size={17} />}
                    <span>{mobileOpen ? '닫기' : '메뉴'}</span>
                </MobileMenuButton>
            </NavContainer>
            <MobileNavigation
                id="mobile-navigation"
                aria-label="모바일 메뉴"
                hidden={!mobileOpen}
                onClick={(event) => {
                    if (event.target instanceof Element && event.target.closest('a')) {
                        setMobileOpen(false);
                    }
                }}
            >
                {mobileLinks.map(({ href, label }) => (
                    <Link
                        key={href}
                        href={href}
                        aria-current={pathname === href ? 'page' : undefined}
                    >
                        {label}
                    </Link>
                ))}
                <div className="categories">
                    <p>Categories</p>
                    {categoryLinks.map(({ href, label, icon: Icon }) => (
                        <Link
                            key={href}
                            href={href}
                            aria-current={pathname === href ? 'page' : undefined}
                        >
                            <Icon aria-hidden="true" /> {label}
                        </Link>
                    ))}
                </div>
                <div className="socials">
                    <Link
                        href="https://github.com/devbini"
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        GitHub
                    </Link>
                    <Link
                        href="https://linkedin.com/in/chanbeen"
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        LinkedIn
                    </Link>
                    <Link href="/photo" aria-current={pathname === '/photo' ? 'page' : undefined}>
                        Photo Archive
                    </Link>
                </div>
            </MobileNavigation>
        </HeaderWrapper>
    );
}

// 스타일 컴포넌트 목록
const HeaderWrapper = styled.header`
    position: sticky;
    top: 0;
    height: 4rem;
    /* Route layouts already reserve the space for the header. */
    margin-bottom: -4rem;
    z-index: 50;
    background-color: var(--header-bg);
    backdrop-filter: blur(12px);
    border-bottom: 1px solid var(--header-border);
`;

const NavContainer = styled.div`
    max-width: 1200px;
    margin: 0 auto;
    padding: 0 1.5rem;
    height: 4rem;
    display: grid;
    grid-template-columns: 1fr auto 1fr;
    align-items: center;
    @media (max-width: 767px) {
        grid-template-columns: 1fr auto;
        padding: 0 1rem;
    }
`;

const LogoLink = styled(Link)`
    font-size: 1.25rem;
    font-weight: 900;
    letter-spacing: -0.05em;
    display: flex;
    justify-self: start;
    align-items: center;
    gap: 0.5rem;
    color: var(--palette-0f172a);
    text-decoration: none;

    .icon {
        color: var(--palette-2563eb);
    }
    &:hover {
        opacity: 0.7;
    }
`;

const NavMenu = styled.nav`
    display: none;
    @media (min-width: 768px) {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        align-items: center;
        gap: 0.25rem;
        padding: 0.2rem;
        border: 1px solid var(--header-border);
        border-radius: 999px;
        background: var(--palette-f8fafc);
    }
`;

const NavItem = styled(Link)`
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-height: 34px;
    padding-inline: 0.85rem;
    border-radius: 999px;
    font-size: 0.8125rem;
    font-weight: 650;
    color: var(--palette-475569);

    &:hover,
    &:focus-visible {
        color: var(--palette-0f172a);
        background: var(--palette-ffffff);
    }

    &[aria-current] {
        color: var(--palette-0f172a);
        background: var(--palette-ffffff);
        box-shadow:
            0 0 0 1px var(--header-border),
            0 1px 3px #0001;
    }

    @media (prefers-reduced-motion: no-preference) {
        transition:
            background-color 160ms ease,
            color 160ms ease;
    }
`;

const DropdownWrapper = styled.div`
    position: relative;

    > a {
        width: 100%;
    }

    &:has(a:focus-visible) > [data-blog-categories] {
        opacity: 1;
        visibility: visible;
        pointer-events: auto;
        transform: translate(-50%, 0);
        transition-delay: 0s;
    }

    @media (hover: hover) and (pointer: fine) {
        &:hover > [data-blog-categories] {
            opacity: 1;
            visibility: visible;
            pointer-events: auto;
            transform: translate(-50%, 0);
            transition-delay: 0s;
        }
    }
`;

const DropdownContent = styled.div`
    position: absolute;
    top: 100%;
    left: 50%;
    width: 14rem;
    padding-top: 0.95rem;
    opacity: 0;
    visibility: hidden;
    pointer-events: none;
    transform: translate(-50%, -5px);

    @media (prefers-reduced-motion: no-preference) {
        transition:
            opacity 180ms ease-out,
            transform 180ms ease-out,
            visibility 0s linear 180ms;
    }
`;
const DropdownBox = styled.div`
    background: var(--palette-ffffff);
    border: 1px solid var(--palette-e2e8f0);
    border-radius: 0.75rem;
    box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1);
    overflow: hidden;
    padding: 0.25rem;
`;

const DropdownItem = styled(Link)`
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.5rem 0.75rem;
    border-radius: 0.5rem;
    font-size: 0.875rem;
    font-weight: 500;
    color: var(--palette-475569);
    text-decoration: none;
    transition: background 0.2s;

    .icon {
        font-size: 1rem;
    }
    &:hover,
    &:focus-visible,
    &[aria-current] {
        background-color: var(--palette-f8fafc);
        color: var(--palette-2563eb);
    }
`;

const SocialLinks = styled.div`
    display: flex;
    justify-self: end;
    gap: 1rem;
    align-items: center;
    height: 1.5rem;
    @media (max-width: 767px) {
        display: none;
    }
    @media (max-width: 480px) {
        gap: 0.65rem;
        padding-left: 0.75rem;
    }

    a {
        color: var(--palette-64748b);
        transition: color 0.2s;
        &[aria-current='page'] {
            color: var(--palette-2563eb);
        }
        &:hover {
            color: var(--palette-0f172a);
        }
        /* LinkedIn Specific */
        &:nth-child(2):hover {
            color: var(--palette-1d4ed8);
        }
        &:nth-child(3):hover {
            color: var(--palette-0f172a);
        }
    }
`;

const GalleryLink = styled(Link)`
    position: relative;

    span {
        position: absolute;
        top: calc(100% + 0.55rem);
        left: 50%;
        translate: -50% 0;
        padding: 0.2rem 0.45rem;
        border: 1px solid var(--header-border);
        border-radius: 0.3rem;
        background: var(--palette-ffffff);
        color: var(--palette-0f172a);
        font-size: 0.7rem;
        font-weight: 600;
        white-space: nowrap;
        pointer-events: none;
        visibility: hidden;
    }

    &:hover span,
    &:focus-visible span {
        visibility: visible;
    }
`;
const MobileMenuButton = styled.button`
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.4rem;
    height: 40px;
    padding-inline: 0.7rem;
    border: 1px solid var(--header-border);
    border-radius: 999px;
    background: var(--palette-f8fafc);
    font-size: 0.8125rem;
    font-weight: 650;
    color: var(--palette-0f172a);
    cursor: pointer;

    &:hover {
        background: var(--palette-f1f5f9);
    }
    &:focus-visible {
        outline: 2px solid var(--palette-2563eb);
        outline-offset: 2px;
    }
    @media (min-width: 768px) {
        display: none;
    }
`;

const MobileNavigation = styled.nav`
    position: absolute;
    top: 100%;
    left: 0;
    right: 0;
    max-height: calc(100vh - 4rem);
    max-height: calc(100dvh - 4rem);
    overflow-y: auto;
    overscroll-behavior: contain;
    padding: 0.75rem 1rem 1rem;
    background: var(--palette-ffffff);
    border-bottom: 1px solid var(--palette-e2e8f0);
    box-shadow: 0 16px 24px -16px rgb(0 0 0 / 24%);

    &[hidden] {
        display: none;
    }
    a {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        min-height: 44px;
        padding: 0.65rem 0.75rem;
        border-radius: 0.5rem;
        font-size: 0.875rem;
        font-weight: 600;
        color: var(--palette-475569);
        text-decoration: none;
    }
    a:hover,
    a[aria-current='page'] {
        background: var(--palette-f1f5f9);
        color: var(--palette-2563eb);
    }
    a:focus-visible {
        outline: 2px solid var(--palette-2563eb);
        outline-offset: -2px;
    }
    .categories,
    .socials {
        margin-top: 0.5rem;
        padding-top: 0.5rem;
        border-top: 1px solid var(--palette-e2e8f0);
    }
    .categories p {
        padding: 0.5rem 0.75rem;
        font-size: 0.625rem;
        letter-spacing: 0.1em;
        text-transform: uppercase;
        color: var(--palette-64748b);
    }
    .socials {
        display: flex;
        flex-wrap: wrap;
        gap: 0.5rem;
    }
    @media (min-width: 768px) {
        display: none;
    }
`;
