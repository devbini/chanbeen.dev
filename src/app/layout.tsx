import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import Header from '@/components/header';
import ThemeToggle from '@/components/theme-toggle';
import { ThemeProvider } from '@/components/theme-provider';
import { themeInitScript } from '@/lib/theme-script';
import Footer from '@/components/footer';
import StyledComponentsRegistry from '@/lib/registry';
import Script from 'next/script';
import { blogShareCoverUrl } from '@/lib/post-display';

const inter = Inter({ subsets: ['latin'] });
const GA_ID = process.env.NEXT_PUBLIC_GA_ID;

export const metadata: Metadata = {
    title: '찬빈.com | 소프트웨어 엔지니어 기술 블로그',
    description: '[찬빈.com] 실무에서의 기술적 챌린지와 경험을 공유합니다.',
    other: {
        'google-site-verification': 'uD9P9Pv7oLPV7ZpTN031Hi6BkIPvlGb0w1rW9FMQXFY',
        'naver-site-verification': '1ead47515e0286ec0bb8f1c02807f56135d84c9a',
    },
    openGraph: {
        title: '찬빈.com | 김찬빈 기술 블로그',
        description: '더 나은 엔지니어가 되기 위한 기술적 고민과 기록을 나누는 공간입니다.',
        url: 'https://chanbeen.com',
        siteName: '찬빈.com',
        images: [
            {
                url: blogShareCoverUrl,
                width: 1200,
                height: 630,
                alt: '찬빈.com 블로그 커버',
            },
        ],
        type: 'website',
        locale: 'ko_KR',
    },
    twitter: {
        card: 'summary_large_image',
        title: '찬빈.com | 김찬빈 기술 블로그',
        description: '기술과 경험을 함께 공유하는 엔지니어의 공간.',
        images: [blogShareCoverUrl],
    },
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="ko" suppressHydrationWarning>
            <head>
                <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
            </head>
            <body className={`${inter.className} antialiased`}>
                {GA_ID && (
                    <>
                        <Script
                            src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
                            strategy="afterInteractive"
                        />
                        <Script id="google-analytics" strategy="afterInteractive">
                            {`
                                window.dataLayer = window.dataLayer || [];
                                function gtag(){dataLayer.push(arguments);}
                                gtag('js', new Date());

                                gtag('config', '${GA_ID}');
                            `}
                        </Script>
                    </>
                )}

                <StyledComponentsRegistry>
                    <ThemeProvider>
                        <Header />
                        {children}
                        <Footer />
                        <ThemeToggle />
                    </ThemeProvider>
                </StyledComponentsRegistry>
            </body>
        </html>
    );
}
