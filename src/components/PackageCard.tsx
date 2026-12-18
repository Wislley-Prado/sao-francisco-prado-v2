
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Clock, Users, Fish, Star, Calendar } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PackageCardImage } from '@/components/packages/PackageCardImage';
import { stripHtml } from '@/utils/textUtils';

interface Package {
  id: number;
  title: string;
  description: string;
  price: string;
  duration: string;
  people: string;
  rating: number;
  features: string[];
  image: string;
  popular: boolean;
  slug?: string;
}

interface PackageCardProps {
  pkg: Package;
}

const PackageCard = ({ pkg }: PackageCardProps) => {
  const packageRoute = pkg.slug ? `/pacote/${pkg.slug}` : '/pacotes';

  return (
    <Card 
      className={`group relative overflow-hidden transition-all duration-300 hover:shadow-2xl hover:-translate-y-2 ${
        pkg.popular 
          ? 'ring-2 ring-sunset-orange shadow-xl scale-105' 
          : 'hover:shadow-lg'
      }`}
    >
      <CardHeader className="p-0">
        <PackageCardImage src={pkg.image} alt={pkg.title} width={600} quality={75} />
      </CardHeader>

      <CardContent className="p-6">
        <div className="flex items-center justify-between gap-2 mb-2">
          {pkg.popular ? (
            <Badge className="bg-sunset-orange text-white">
              Mais Popular
            </Badge>
          ) : (
            <span />
          )}
          <div className="flex items-center gap-1 text-sm font-medium text-foreground">
            <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
            <span>{pkg.rating}</span>
          </div>
        </div>
        <CardTitle className="text-2xl font-bold mb-2 text-foreground group-hover:text-rio-blue transition-colors">
          <Link to={packageRoute} className="hover:underline">
            {pkg.title}
          </Link>
        </CardTitle>
        <p className="text-gray-600 mb-4 line-clamp-3">{stripHtml(pkg.description)}</p>

        {/* Package Info */}
        <div className="flex justify-between items-center mb-4">
          <div className="text-3xl font-bold text-rio-blue">{pkg.price}</div>
          <div className="text-right text-sm text-gray-500">
            <div className="flex items-center">
              <Clock className="h-4 w-4 mr-1" />
              {pkg.duration}
            </div>
            <div className="flex items-center">
              <Users className="h-4 w-4 mr-1" />
              {pkg.people}
            </div>
          </div>
        </div>

        {/* Features */}
        <div className="space-y-2 mb-6">
          {pkg.features.map((feature, index) => (
            <div key={index} className="flex items-center text-sm text-gray-600">
              <Fish className="h-4 w-4 mr-2 text-water-green" />
              {feature}
            </div>
          ))}
        </div>

        {/* CTA Button */}
        <Button 
          className={`w-full ${
            pkg.popular 
              ? 'bg-sunset-orange hover:bg-orange-600' 
              : 'bg-rio-blue hover:bg-blue-600'
          } text-white`}
          asChild
        >
          <Link to={packageRoute} aria-label={`Ver detalhes do pacote ${pkg.title}`}>
            <Calendar className="mr-2 h-4 w-4" />
            Ver Pacote {pkg.title}
          </Link>
        </Button>
      </CardContent>
    </Card>
  );
};

export default PackageCard;
