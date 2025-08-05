import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { LogOut, User } from "lucide-react";
import { Link } from "wouter";
import type { User as UserType } from "@shared/schema";

export default function Home() {
  const { user } = useAuth() as { user: UserType | undefined };

  return (
    <div className="min-h-screen bg-slate-900">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white" data-testid="title-welcome">
              Welcome back{user?.firstName ? `, ${user.firstName}` : ''}!
            </h1>
            <p className="text-slate-300" data-testid="text-subtitle">
              Ready to explore the Grand Exchange?
            </p>
          </div>
          
          <div className="flex items-center gap-4">
            {user?.profileImageUrl && (
              <img 
                src={user.profileImageUrl} 
                alt="Profile" 
                className="w-10 h-10 rounded-full object-cover"
                data-testid="img-profile"
              />
            )}
            <div className="flex items-center gap-2 text-slate-300" data-testid="text-user-info">
              <User className="h-4 w-4" />
              <span>{user?.email || 'User'}</span>
            </div>
            <Button 
              asChild
              variant="outline" 
              size="sm"
              className="border-slate-600 text-slate-300 hover:bg-slate-800"
              data-testid="button-logout"
            >
              <a href="/api/logout">
                <LogOut className="h-4 w-4 mr-2" />
                Logout
              </a>
            </Button>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          <Card className="bg-slate-800 border-slate-700" data-testid="card-dashboard">
            <CardHeader>
              <CardTitle className="text-white">Market Dashboard</CardTitle>
              <CardDescription className="text-slate-300">
                Browse all items and track real-time prices
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild className="w-full bg-orange-600 hover:bg-orange-700" data-testid="button-dashboard">
                <Link href="/dashboard">View Dashboard</Link>
              </Button>
            </CardContent>
          </Card>

          <Card className="bg-slate-800 border-slate-700" data-testid="card-favorites">
            <CardHeader>
              <CardTitle className="text-white">My Favorites</CardTitle>
              <CardDescription className="text-slate-300">
                Quick access to your saved items
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild variant="outline" className="w-full border-slate-600 text-slate-300 hover:bg-slate-700" data-testid="button-favorites">
                <Link href="/favorites">View Favorites</Link>
              </Button>
            </CardContent>
          </Card>

          <Card className="bg-slate-800 border-slate-700" data-testid="card-profile">
            <CardHeader>
              <CardTitle className="text-white">Profile Settings</CardTitle>
              <CardDescription className="text-slate-300">
                Manage your account preferences
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild variant="outline" className="w-full border-slate-600 text-slate-300 hover:bg-slate-700" data-testid="button-profile">
                <Link href="/profile">Edit Profile</Link>
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Welcome Message */}
        <Card className="bg-slate-800 border-slate-700" data-testid="card-welcome">
          <CardHeader>
            <CardTitle className="text-white">Getting Started</CardTitle>
          </CardHeader>
          <CardContent className="text-slate-300">
            <p className="mb-4">
              Welcome to OSRS Exchange Pro! Here's what you can do:
            </p>
            <ul className="list-disc list-inside space-y-2">
              <li>Browse over 4,295 OSRS items with live pricing data</li>
              <li>Sort items by price, margin, volume, and more</li>
              <li>Save your favorite items for quick access</li>
              <li>Track profit margins with accurate Grand Exchange tax calculations</li>
              <li>Get hourly price updates from the official RuneScape Wiki API</li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}