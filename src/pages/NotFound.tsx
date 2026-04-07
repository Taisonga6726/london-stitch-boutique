import { Link } from "react-router-dom";
import { useTranslation } from "@/contexts/LanguageContext";

const NotFound = () => {
  const { t } = useTranslation();
  return (
    <div className="container mx-auto px-4 py-20 text-center">
      <h1 className="font-display text-6xl font-bold text-gold-3d mb-4">404</h1>
      <p className="text-muted-foreground mb-6">Page not found</p>
      <Link to="/" className="text-sm text-accent hover:underline tracking-wide">
        {t('nav.home')}
      </Link>
    </div>
  );
};

export default NotFound;
