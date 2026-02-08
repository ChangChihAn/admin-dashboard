import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Filter, Eye } from 'lucide-react';
import { api } from '../services/api';
import { AppStatus, AppSubmission } from '../types';
import { Button, Input, Badge, Card, CardContent, CardHeader, CardTitle } from '../components/ui';

const ReviewQueue: React.FC = () => {
  const navigate = useNavigate();
  const [submissions, setSubmissions] = useState<AppSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');

  useEffect(() => {
    const fetchSubmissions = async () => {
      try {
        const data = await api.submissions.list();
        // Filter only those needing review or recently reviewed for the queue view
        const inQueue = data.filter(s => s.status === AppStatus.IN_REVIEW);
        setSubmissions(inQueue);
      } finally {
        setLoading(false);
      }
    };
    fetchSubmissions();
  }, []);

  const filteredSubmissions = submissions.filter(s => 
    s.appName.toLowerCase().includes(filter.toLowerCase()) || 
    s.developerName.toLowerCase().includes(filter.toLowerCase())
  );

  const getStatusBadge = (status: AppStatus) => {
    switch (status) {
      case AppStatus.IN_REVIEW: return <Badge variant="warning">In Review</Badge>;
      case AppStatus.APPROVED: return <Badge variant="success">Approved</Badge>;
      case AppStatus.REJECTED: return <Badge variant="destructive">Rejected</Badge>;
      default: return <Badge variant="secondary">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Review Queue</h1>
          <p className="text-slate-500">Manage pending app submissions.</p>
        </div>
        <div className="flex items-center space-x-2">
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-500" />
            <Input 
              placeholder="Search apps..." 
              className="pl-9 w-64" 
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            />
          </div>
          <Button variant="outline" size="sm">
            <Filter className="w-4 h-4 mr-2" />
            Filter
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader className="border-b bg-slate-50/50 p-4">
          <div className="grid grid-cols-12 text-xs font-semibold uppercase text-slate-500 tracking-wider">
            <div className="col-span-4 pl-2">App Name</div>
            <div className="col-span-3">Developer</div>
            <div className="col-span-2">Version</div>
            <div className="col-span-2">Submitted</div>
            <div className="col-span-1 text-right">Action</div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-8 text-center text-slate-500">Loading submissions...</div>
          ) : filteredSubmissions.length === 0 ? (
            <div className="p-8 text-center text-slate-500">No pending submissions found.</div>
          ) : (
            <div className="divide-y divide-slate-100">
              {filteredSubmissions.map((sub) => (
                <div key={sub.id} className="grid grid-cols-12 items-center p-4 hover:bg-slate-50 transition-colors">
                  <div className="col-span-4 flex items-center space-x-3 pl-2">
                    <div className="w-10 h-10 rounded-lg bg-slate-200 flex items-center justify-center text-slate-500 font-bold">
                      {sub.appName.substring(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-medium text-slate-900">{sub.appName}</p>
                      <p className="text-xs text-slate-500">ID: {sub.appId}</p>
                    </div>
                  </div>
                  <div className="col-span-3 text-sm text-slate-600">{sub.developerName}</div>
                  <div className="col-span-2">
                    <Badge variant="outline" className="font-mono text-xs">{sub.version}</Badge>
                  </div>
                  <div className="col-span-2 text-sm text-slate-500">
                    {new Date(sub.submittedAt).toLocaleDateString()}
                  </div>
                  <div className="col-span-1 flex justify-end">
                    <Button 
                      size="sm" 
                      variant="primary" 
                      onClick={() => navigate(`/reviews/${sub.id}`)}
                    >
                      <Eye className="w-4 h-4 mr-1" />
                      Review
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default ReviewQueue;