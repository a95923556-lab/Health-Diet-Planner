import React from 'react';
import { Link } from 'react-router-dom';
import { Button, Card } from '../components/UI';
import { BrandMark } from '../components/BrandMark';

export function NotFoundPage() {
  return (
    <div className="min-h-screen bg-[#F6F8F6] flex items-center justify-center p-6">
      <Card className="max-w-md p-8 text-center space-y-4">
        <div className="flex justify-center">
          <BrandMark size={44} />
        </div>
        <h1 className="font-display text-2xl font-bold text-[#192820]">Page not found</h1>
        <p className="text-sm text-[#58665E]">
          That link doesn’t match a page in Health Diet Planner. Jump back to your dashboard or explore recipes.
        </p>
        <div className="flex justify-center gap-2.5 pt-2">
          <Link to="/app"><Button>Go to Dashboard</Button></Link>
          <Link to="/"><Button variant="outline">Landing Page</Button></Link>
        </div>
      </Card>
    </div>
  );
}
