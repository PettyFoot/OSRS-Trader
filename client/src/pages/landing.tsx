import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp, Shield, Clock, Star } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <div className="container mx-auto px-4 py-16">
        {/* Header */}
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold text-white mb-6" data-testid="title-landing">
            OSRS Exchange Pro
          </h1>
          <p className="text-xl text-slate-300 mb-8 max-w-2xl mx-auto" data-testid="text-description">
            Your ultimate companion for Old School RuneScape Grand Exchange trading. 
            Track real-time prices, analyze margins, and maximize your profits.
          </p>
          <Button 
            asChild
            size="lg" 
            className="bg-orange-600 hover:bg-orange-700 text-white px-8 py-3 text-lg"
            data-testid="button-login"
          >
            <a href="/api/login">Login to Get Started</a>
          </Button>
        </div>

        {/* Features */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          <Card className="bg-slate-800 border-slate-700" data-testid="card-feature-realtime">
            <CardHeader>
              <TrendingUp className="h-8 w-8 text-orange-500 mb-2" />
              <CardTitle className="text-white">Real-Time Data</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription className="text-slate-300">
                Live pricing from the RuneScape Wiki API with hourly updates
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="bg-slate-800 border-slate-700" data-testid="card-feature-favorites">
            <CardHeader>
              <Star className="h-8 w-8 text-orange-500 mb-2" />
              <CardTitle className="text-white">Personal Favorites</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription className="text-slate-300">
                Save and track your favorite items for quick access
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="bg-slate-800 border-slate-700" data-testid="card-feature-margins">
            <CardHeader>
              <Shield className="h-8 w-8 text-orange-500 mb-2" />
              <CardTitle className="text-white">Accurate Margins</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription className="text-slate-300">
                Profit calculations accounting for Grand Exchange tax
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="bg-slate-800 border-slate-700" data-testid="card-feature-sorting">
            <CardHeader>
              <Clock className="h-8 w-8 text-orange-500 mb-2" />
              <CardTitle className="text-white">Advanced Sorting</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription className="text-slate-300">
                Sort by price, margin, volume, and more to find the best deals
              </CardDescription>
            </CardContent>
          </Card>
        </div>

        {/* Stats */}
        <div className="text-center bg-slate-800 rounded-lg p-8 border border-slate-700">
          <h2 className="text-2xl font-bold text-white mb-4" data-testid="title-stats">
            Live Market Data
          </h2>
          <div className="grid grid-cols-3 gap-8">
            <div data-testid="stat-items">
              <div className="text-3xl font-bold text-orange-500">4,295+</div>
              <div className="text-slate-300">Items Tracked</div>
            </div>
            <div data-testid="stat-updates">
              <div className="text-3xl font-bold text-orange-500">Hourly</div>
              <div className="text-slate-300">Price Updates</div>
            </div>
            <div data-testid="stat-accuracy">
              <div className="text-3xl font-bold text-orange-500">100%</div>
              <div className="text-slate-300">Official Data</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}