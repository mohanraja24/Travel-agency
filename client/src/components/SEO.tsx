import { useEffect } from 'react';
import { useSettings } from '../contexts/SettingsContext';

interface SEOProps {
  title?: string;
  description?: string;
  ogImage?: string;
}

export const SEO: React.FC<SEOProps> = ({ title, description, ogImage }) => {
  const { settings } = useSettings();

  useEffect(() => {
    const fullTitle = title
      ? `${title} | ${settings.companyName}`
      : settings.seo?.metaTitle || settings.companyName;
    document.title = fullTitle;

    const metaDesc = description || settings.seo?.metaDescription || settings.tagline;
    let descTag = document.querySelector('meta[name="description"]');
    if (!descTag) {
      descTag = document.createElement('meta');
      descTag.setAttribute('name', 'description');
      document.head.appendChild(descTag);
    }
    descTag.setAttribute('content', metaDesc);

    const ogTitleTag = document.querySelector('meta[property="og:title"]');
    if (ogTitleTag) ogTitleTag.setAttribute('content', fullTitle);

    const ogDescTag = document.querySelector('meta[property="og:description"]');
    if (ogDescTag) ogDescTag.setAttribute('content', metaDesc);

    if (ogImage) {
      let ogImgTag = document.querySelector('meta[property="og:image"]');
      if (!ogImgTag) {
        ogImgTag = document.createElement('meta');
        ogImgTag.setAttribute('property', 'og:image');
        document.head.appendChild(ogImgTag);
      }
      ogImgTag.setAttribute('content', ogImage);
    }
  }, [title, description, ogImage, settings]);

  return null;
};
