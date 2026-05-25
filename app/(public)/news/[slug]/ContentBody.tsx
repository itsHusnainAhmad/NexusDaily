import { sanitizeHtml } from '@/lib/utils/sanitize';
import { Article } from '@/types';

export default function ContentBody({ article }: { article: Article }) {
  const rawBody = article.body || article.body || '';
  const sanitizedBody = sanitizeHtml(rawBody);

  return (
    <div className="english-body text-[18px] text-[#1d1c17] font-english space-y-12">
       <div 
         className="editorial-content"
         dangerouslySetInnerHTML={{ 
           __html: sanitizedBody 
         }} 
       />
       
       <style dangerouslySetInnerHTML={{ __html: `
          .editorial-content p {
            margin-bottom: 2rem;
            line-height: 1.8;
          }
          .editorial-content h2, .editorial-content h3 {
            font-family: inherit;
            font-weight: bold;
            color: #ebb314;
          }
          .editorial-content h2 {
            font-size: 30px;
            margin-top: 2rem;
            margin-bottom: 2rem;
            border-left: 4px solid #FF6900;
            padding-left: 1rem;
          }
          .editorial-content blockquote {
            background-color: #f8f3eb;
            padding: 2.5rem;
            border-left: 8px solid #FF6900;
            margin: 3rem 0;
            font-style: italic;
            position: relative;
          }
          .editorial-content iframe {
            width: 100%;
            aspect-ratio: 16/9;
            max-width: 100%;
            border-radius: 0.5rem;
            margin: 2rem 0;
            box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1);
          }
          .editorial-content img {
            max-width: 100%;
            height: auto;
            border-radius: 0.5rem;
            margin: 2rem auto;
            display: block;
            box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1);
          }
          .editorial-content a {
            color: #FF6900;
            text-decoration: underline;
          }
          .editorial-content a:hover {
            color: #D35400;
          }
        ` }} />
    </div>
  );
}
