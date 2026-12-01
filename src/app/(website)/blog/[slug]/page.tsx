import { defaultSocialImage } from "@/lib/social-image";
import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Clock3,
  UserRound,
} from "lucide-react";
import { getBlogCategories, getBlogListing, getBlogPost } from "@/lib/blog-api";
import { firstBlogImage, prepareBlogContent } from "@/lib/blog-content";
import { frameBlogContent } from "@/lib/blog-frame";
import { BlogPromotion } from "@/components/blog/blog-promotion";
import { blackFridayBannerVisibility } from "@/data/promotions";
import {
  BlogBestPlans,
  BlogBestPlansLoading,
} from "@/components/blog/blog-best-plans";
import { getBestPlansCatalog } from "@/lib/black-friday-best-plans";
import {
  getBlogPromotionPlacement,
  splitBlogPromotionBody,
} from "@/lib/blog-promotion";
import { blogListingHref } from "@/lib/blog-links";
import {
  PostGrid,
  dateLabel,
  SectionHeading,
} from "@/components/blog/blog-components";
import styles from "@/components/blog/blog.module.css";
import { StructuredData } from "@/components/seo/structured-data";
import { buildBlogPostSchema } from "@/lib/structured-data";

export const revalidate = 300;
export const dynamicParams = true;
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const categories = await getBlogCategories();
  if (categories.some((category) => category.slug === slug))
    redirect(blogListingHref({ category: slug }));
  const post = await getBlogPost(slug);
  if (!post) notFound();
  const contentImage = firstBlogImage(post.content);
  const socialImage = contentImage
    ? { ...contentImage, alt: contentImage.alt || post.title }
    : post.image
      ? { url: post.image, alt: post.imageAlt || post.title }
      : defaultSocialImage;
  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: `https://interdata.vn${post.href}` },
    openGraph: {
      title: post.title,
      description: post.excerpt,
      url: `https://interdata.vn${post.href}`,
      type: "article",
      publishedTime: post.publishedAt,
      modifiedTime: post.modifiedAt,
      locale: "vi_VN",
      images: [socialImage],
    },
  };
}

export default async function SinglePost({ params }: Props) {
  const { slug } = await params;
  const categories = await getBlogCategories();
  if (categories.some((category) => category.slug === slug))
    redirect(blogListingHref({ category: slug }));
  const post = await getBlogPost(slug);
  if (!post) notFound();
  const bestPlans = getBestPlansCatalog();
  const { html, toc, readingMinutes } = prepareBlogContent(
    post.content,
    categories,
  );
  const { opening, body } = frameBlogContent(html);
  const promotionSplit = blackFridayBannerVisibility.blog
    ? splitBlogPromotionBody(body)
    : null;
  const promotionPlacement = blackFridayBannerVisibility.blog
    ? await getBlogPromotionPlacement(!!promotionSplit)
    : null;
  const promotion = promotionPlacement && (
    <BlogPromotion
      key={`${post.id}-${promotionPlacement}`}
      placement={promotionPlacement}
      pageType="article"
    />
  );
  const contents = toc.filter((item) => item.level === 2);
  const related = await getBlogListing(categories, {
    category: post.categories[0]?.slug,
    perPage: 3,
    exclude: [post.id],
  });
  return (
    <main id="main-content" className={`${styles.page} ${styles.postPage}`}>
      <StructuredData
        id="page-structured-data"
        data={buildBlogPostSchema(post, readingMinutes)}
      />
      <header className={styles.postHeader}>
        <div className={styles.container}>
          <nav className={styles.breadcrumb} aria-label="Đường dẫn">
            <Link href="/">Trang chủ</Link>
            <span>/</span>
            <Link href="/blog/">Blog</Link>
            {post.categories[0] && (
              <>
                <span>/</span>
                <Link
                  href={blogListingHref({ category: post.categories[0].slug })}
                >
                  {post.categories[0].name}
                </Link>
              </>
            )}
          </nav>
          <div className={styles.postCategories}>
            {post.categories.map((category) => (
              <Link
                key={category.id}
                href={blogListingHref({ category: category.slug })}
              >
                {category.name}
              </Link>
            ))}
          </div>
          <h1>{post.title}</h1>
          <div className={styles.postMeta}>
            {post.author && (
              <span>
                <UserRound size={16} aria-hidden="true" />
                {post.author}
              </span>
            )}
            <span>
              <CalendarDays size={16} aria-hidden="true" />
              <time dateTime={post.publishedAt}>
                {dateLabel(post.publishedAt)}
              </time>
            </span>
            <span>
              <Clock3 size={16} aria-hidden="true" />
              {readingMinutes} phút đọc
            </span>
          </div>
          {post.excerpt && <p className={styles.postIntro}>{post.excerpt}</p>}
        </div>
      </header>
      <div className={styles.container}>
        <Suspense fallback={<BlogBestPlansLoading />}>
          <BlogBestPlans catalog={bestPlans} />
        </Suspense>
      </div>
      <div className={`${styles.container} ${styles.articleGrid}`}>
        <aside
          className={styles.articleAside}
          data-has-toc={contents.length > 0}
        >
          {!!contents.length && (
            <nav className={styles.toc} aria-label="Mục lục">
              <p>NỘI DUNG BÀI VIẾT</p>
              <ul>
                {contents.map((item) => (
                  <li key={item.id}>
                    <a href={`#${item.id}`}>{item.title}</a>
                  </li>
                ))}
              </ul>
            </nav>
          )}
          <div className={styles.asideCta}>
            <span>HẠ TẦNG CHO DỰ ÁN CỦA BẠN</span>
            <h2>Bắt đầu cùng InterData</h2>
            <p>
              VPS và Cloud Server linh hoạt cho website, ứng dụng và hệ thống
              doanh nghiệp.
            </p>
            <Link href="/thue-vps/">
              Khám phá dịch vụ <ArrowRight size={17} />
            </Link>
          </div>
        </aside>
        <article
          className={styles.articleContent}
          aria-label="Nội dung bài viết"
        >
          {opening.trim() && (
            <div
              data-article-opening
              dangerouslySetInnerHTML={{ __html: opening }}
            />
          )}
          {promotionPlacement === "early" && promotion}
          {promotionPlacement === "middle" && promotionSplit ? (
            <div data-article-body>
              <div
                dangerouslySetInnerHTML={{ __html: promotionSplit.before }}
              />
              {promotion}
              <div dangerouslySetInnerHTML={{ __html: promotionSplit.after }} />
            </div>
          ) : (
            <div data-article-body dangerouslySetInnerHTML={{ __html: body }} />
          )}
          {promotionPlacement === "end" && promotion}
        </article>
      </div>
      <div className={`${styles.container} ${styles.articleFooter}`}>
        <Link href="/blog/" className={styles.sectionLink}>
          <ArrowLeft size={18} />
          Trở về Blog
        </Link>
        <span>
          Cập nhật:{" "}
          <time dateTime={post.modifiedAt}>{dateLabel(post.modifiedAt)}</time>
        </span>
      </div>
      <section
        className={`${styles.container} ${styles.related}`}
        aria-labelledby="related-title"
      >
        <SectionHeading
          id="related-title"
          eyebrow="TIẾP TỤC KHÁM PHÁ"
          title="Bài viết liên quan"
          href={blogListingHref({ category: post.categories[0]?.slug })}
        />
        <PostGrid listing={related} />
      </section>
    </main>
  );
}
