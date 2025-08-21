import { useState, useEffect } from 'react';
import { Search, Heart, Download, Grid, List, Menu, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';

const Index = () => {
  const [wallpapers, setWallpapers] = useState<any[]>([]);
  const [filteredWallpapers, setFilteredWallpapers] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [favorites, setFavorites] = useState<number[]>([]);
  const { toast } = useToast();

  // Mock wallpaper data
  useEffect(() => {
    const mockWallpapers = Array.from({ length: 24 }, (_, i) => ({
      id: i + 1,
      title: `Wallpaper ${i + 1}`,
      category: ['Nature', 'Abstract', 'City', 'Minimal'][i % 4],
      url: `https://picsum.photos/400/700?random=${i + 1}`,
      thumbnail: `https://picsum.photos/200/300?random=${i + 1}`,
      downloads: Math.floor(Math.random() * 10000),
      isFavorite: false,
    }));
    
    setWallpapers(mockWallpapers);
    setFilteredWallpapers(mockWallpapers);
  }, []);

  // Filter wallpapers based on search
  useEffect(() => {
    if (!searchQuery) {
      setFilteredWallpapers(wallpapers);
    } else {
      const filtered = wallpapers.filter(wallpaper => 
        wallpaper.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        wallpaper.category.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredWallpapers(filtered);
    }
  }, [searchQuery, wallpapers]);

  const toggleFavorite = (id: number) => {
    setFavorites(prev => {
      if (prev.includes(id)) {
        return prev.filter(favId => favId !== id);
      } else {
        return [...prev, id];
      }
    });
    
    toast({
      title: favorites.includes(id) ? "Removed from favorites" : "Added to favorites",
    });
  };

  const downloadWallpaper = async (url: string, title: string) => {
    try {
      toast({
        title: "Downloading...",
        description: "Preparing your wallpaper download",
      });
      
      // Fetch the image
      const response = await fetch(url);
      const blob = await response.blob();
      
      // Create download link
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = `${title.replace(/\s+/g, '_')}.jpg`;
      
      // Trigger download
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      // Clean up
      window.URL.revokeObjectURL(downloadUrl);
      
      toast({
        title: "Download complete!",
        description: "Your wallpaper has been downloaded",
      });
    } catch (error) {
      toast({
        title: "Download failed",
        description: "There was an error downloading the wallpaper",
        variant: "destructive",
      });
      console.error("Download error:", error);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-background border-b">
        <div className="flex items-center justify-between p-4">
          <div className="flex items-center space-x-2">
            <div className="bg-primary w-8 h-8 rounded-lg flex items-center justify-center">
              <Grid className="text-white" size={20} />
            </div>
            <h1 className="text-xl font-bold">WallpaperHub</h1>
          </div>
          
          <div className="flex items-center space-x-3">
            <Button variant="ghost" size="icon">
              <User className="h-5 w-5" />
            </Button>
            <Button variant="ghost" size="icon">
              <Menu className="h-5 w-5" />
            </Button>
          </div>
        </div>
        
        {/* Search Bar */}
        <div className="px-4 pb-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input
              type="text"
              placeholder="Search wallpapers..."
              className="pl-10 pr-4 py-2 w-full rounded-full"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
        
        {/* Category Tabs */}
        <div className="flex overflow-x-auto px-4 pb-2 hide-scrollbar">
          {['All', 'Nature', 'Abstract', 'City', 'Minimal', 'Space', 'Animals'].map((category) => (
            <Button
              key={category}
              variant="ghost"
              className="flex-shrink-0 mr-2 rounded-full px-4 py-2 text-sm"
            >
              {category}
            </Button>
          ))}
        </div>
      </header>

      {/* View Toggle */}
      <div className="flex justify-end px-4 py-2">
        <div className="flex bg-secondary rounded-lg p-1">
          <Button
            variant={viewMode === 'grid' ? 'default' : 'ghost'}
            size="sm"
            className="px-3 rounded-md"
            onClick={() => setViewMode('grid')}
          >
            <Grid className="h-4 w-4" />
          </Button>
          <Button
            variant={viewMode === 'list' ? 'default' : 'ghost'}
            size="sm"
            className="px-3 rounded-md"
            onClick={() => setViewMode('list')}
          >
            <List className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Wallpaper Grid/List */}
      <main className="px-4 pb-20">
        {viewMode === 'grid' ? (
          <div className="grid grid-cols-2 gap-4">
            {filteredWallpapers.map((wallpaper) => (
              <div key={wallpaper.id} className="relative group">
                <div className="aspect-[9/16] rounded-xl overflow-hidden bg-gray-200">
                  <img 
                    src={wallpaper.url} 
                    alt={wallpaper.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent opacity-0 group-hover:opacity-100 transition-opacity rounded-xl flex flex-col justify-end p-3">
                  <h3 className="text-white font-medium text-sm truncate">{wallpaper.title}</h3>
                  <p className="text-white/80 text-xs mb-2">{wallpaper.category}</p>
                  
                  <div className="flex justify-between">
                    <Button 
                      size="sm" 
                      variant="secondary" 
                      className="rounded-full h-8 px-3 text-xs"
                      onClick={() => downloadWallpaper(wallpaper.url, wallpaper.title)}
                    >
                      <Download className="h-3 w-3 mr-1" />
                      Download
                    </Button>
                    
                    <Button
                      size="icon"
                      variant="secondary"
                      className="rounded-full h-8 w-8"
                      onClick={() => toggleFavorite(wallpaper.id)}
                    >
                      <Heart 
                        className={`h-4 w-4 ${favorites.includes(wallpaper.id) ? 'fill-red-500 text-red-500' : ''}`} 
                      />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            {filteredWallpapers.map((wallpaper) => (
              <div key={wallpaper.id} className="flex items-center space-x-4 bg-card rounded-xl p-3">
                <div className="aspect-square w-16 rounded-lg overflow-hidden bg-gray-200">
                  <img 
                    src={wallpaper.thumbnail} 
                    alt={wallpaper.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                
                <div className="flex-1 min-w-0">
                  <h3 className="font-medium truncate">{wallpaper.title}</h3>
                  <p className="text-sm text-muted-foreground">{wallpaper.category}</p>
                </div>
                
                <div className="flex space-x-2">
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => toggleFavorite(wallpaper.id)}
                  >
                    <Heart 
                      className={`h-5 w-5 ${favorites.includes(wallpaper.id) ? 'fill-red-500 text-red-500' : ''}`} 
                    />
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => downloadWallpaper(wallpaper.url, wallpaper.title)}
                  >
                    <Download className="h-5 w-5" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-background border-t flex justify-around py-3">
        <Button variant="ghost" size="icon" className="rounded-full">
          <Grid className="h-5 w-5" />
        </Button>
        <Button variant="ghost" size="icon" className="rounded-full">
          <Heart className="h-5 w-5" />
        </Button>
        <Button variant="ghost" size="icon" className="rounded-full">
          <Download className="h-5 w-5" />
        </Button>
        <Button variant="ghost" size="icon" className="rounded-full">
          <User className="h-5 w-5" />
        </Button>
      </nav>

      <style>{`
        .hide-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        .hide-scrollbar::-webkit-scrollbar {
          display: none;
        }
      `}</style>
    </div>
  );
};

export default Index;