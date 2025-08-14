import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useState } from 'react';

const testimonials = [
  {
    id: 1,
    title: 'Best trading bot I’ve ever used',
    content:
      'I started using ProteusTrade Pro last month, and I’m blown away. The auto buy and auto sell features are incredibly precise, saving me hours of manual tracking. My profits have grown steadily without me staring at charts all day.',
    author: 'Roberta Casas',
    role: 'Independent Trader',
    avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b47c?w=48&h=48&fit=crop&crop=face',
    fallback: 'RC',
  },
  {
    id: 2,
    title: 'Trading made simple',
    content:
      'I never thought trading Bitcoin could be this easy. The platform’s put and call strategies are automated and smart enough to adapt to market changes. It feels like I have a pro trader working for me 24/7.',
    author: 'Marco Silva',
    role: 'Crypto Enthusiast',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=48&h=48&fit=crop&crop=face',
    fallback: 'MS',
  },
  {
    id: 3,
    title: 'Consistent results, less stress',
    content:
      'With the bot handling my auto buy and sell orders, I’ve reduced my emotional trades drastically. The system executes with precision, and the analytics help me refine my strategies over time.',
    author: 'Ana Costa',
    role: 'Full-time Investor',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=48&h=48&fit=crop&crop=face',
    fallback: 'AC',
  },
  {
    id: 4,
    title: 'Perfect for busy traders',
    content:
      'I run multiple businesses and don’t have time to monitor charts. ProteusTrade Pro’s automation, especially the call and put options, has been a game-changer for keeping my portfolio active and profitable.',
    author: 'João Santos',
    role: 'Entrepreneur & Investor',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=48&h=48&fit=crop&crop=face',
    fallback: 'JS',
  },
  {
    id: 5,
    title: 'Next-level automation',
    content:
      'The bot’s ability to auto buy at dips and auto sell at peaks is insanely accurate. Combined with the strategic put and call functions, I feel in full control of my trades without the manual hassle.',
    author: 'Patricia Lima',
    role: 'Professional Day Trader',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=48&h=48&fit=crop&crop=face',
    fallback: 'PL',
  },
];

export function TestimonialSection() {
  const [currentTestimonial, setCurrentTestimonial] = useState(0);

  const nextTestimonial = () => {
    setCurrentTestimonial((prev) => (prev + 1) % testimonials.length);
  };

  const prevTestimonial = () => {
    setCurrentTestimonial((prev) => (prev - 1 + testimonials.length) % testimonials.length);
  };

  const testimonial = testimonials[currentTestimonial];

  const borderRadius = {
    borderRadius: '50px',
  };

  return (
    <div
      className="hidden lg:flex flex-1 bg-gray-50 bg-cover bg-center relative m-5"
      style={{
        ...borderRadius,
        backgroundImage: "url('/bg-auth.png')",
      }}
    >
      <div
        className="hidden lg:flex flex-1 bg-gray-50 bg-cover bg-center brightness-40 absolute top-0 left-0 z-0 w-full h-full"
        style={{
          ...borderRadius,
          backgroundImage: "url('/bg-auth.png')",
        }}
      ></div>
      <div className="flex-1 relative h-full bg-black/10" style={borderRadius}>
        {/* Content */}
        <div className="relative h-full flex flex-col justify-center items-center p-8 text-white ">
          <div className="relative flex flex-col justify-center items-center p-4 bg-white/95 rounded-2xl mb-2 w-full max-w-md text-black">
            {/* User avatars */}
            <div className="flex -space-x-2 mb-2">
              <Avatar className="border-2 border-white">
                <AvatarImage src="https://images.unsplash.com/photo-1494790108755-2616b612b47c?w=40&h=40&fit=crop&crop=face" />
                <AvatarFallback>U1</AvatarFallback>
              </Avatar>
              <Avatar className="border-2 border-white">
                <AvatarImage src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=40&h=40&fit=crop&crop=face" />
                <AvatarFallback>U2</AvatarFallback>
              </Avatar>
              <Avatar className="border-2 border-white">
                <AvatarImage src="https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=40&h=40&fit=crop&crop=face" />
                <AvatarFallback>U3</AvatarFallback>
              </Avatar>
              <Avatar className="border-2 border-white">
                <AvatarImage src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=40&h=40&fit=crop&crop=face" />
                <AvatarFallback>U4</AvatarFallback>
              </Avatar>
            </div>

            <p className="text-sm opacity-90 font-medium text-gray-800">+2000 traders já usam ProteusTrade</p>
          </div>

          {/* Testimonial Card */}
          <div className="bg-white text-gray-900 rounded-2xl p-6 max-w-md mx-auto shadow-xl relative w-full">
            {/* Profile image in corner */}

            <h3 className="font-semibold text-lg mb-4 text-gray-900">{testimonial.title}</h3>

            <p className="text-gray-600 text-sm leading-relaxed mb-4 text-gray-500">
              &ldquo;{testimonial.content}&rdquo;
            </p>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Avatar className="w-12 h-12 border-2 border-white">
                  <AvatarImage src={testimonial.avatar} />
                  <AvatarFallback>{testimonial.fallback}</AvatarFallback>
                </Avatar>
                <div className="flex flex-col">
                  <p className="font-medium text-sm text-gray-900">{testimonial.author}</p>
                  <p className="text-gray-500 text-xs">{testimonial.role}</p>
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={prevTestimonial}
                  className="w-8 h-8 rounded-full bg-teal-50 flex items-center justify-center hover:bg-gray-200 transition-colors cursor-pointer hover:bg-teal-100"
                >
                  <ChevronLeft className="w-4 h-4 text-teal-700" />
                </button>
                <button
                  onClick={nextTestimonial}
                  className="w-8 h-8 rounded-full bg-teal-50 flex items-center justify-center hover:bg-gray-200 transition-colors cursor-pointer hover:bg-teal-100"
                >
                  <ChevronRight className="w-4 h-4 text-teal-700" />
                </button>
              </div>
            </div>

            {/* Testimonial indicators */}
            <div className="flex justify-center gap-2 mt-4">
              {testimonials.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentTestimonial(index)}
                  className={`w-2 h-2 rounded-full transition-colors ${
                    index === currentTestimonial ? 'bg-teal-700' : 'bg-gray-300'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
