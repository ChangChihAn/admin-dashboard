import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, CheckCircle, XCircle, Download, ExternalLink, 
  ShieldAlert, Smartphone, Monitor, FileJson, Activity 
} from 'lucide-react';
import { api } from '../services/api';
import { AppStatus, AppSubmission, SecurityCheckItem } from '../types';
import { Button, Card, CardContent, CardHeader, CardTitle, Badge } from '../components/ui';

const ReviewDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [submission, setSubmission] = useState<AppSubmission | null>(null);
  const [loading, setLoading] = useState(true);
  const [checklist, setChecklist] = useState<SecurityCheckItem[]>([]);
  const [rejectReason, setRejectReason] = useState('');
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [viewMode, setViewMode] = useState<'desktop' | 'mobile'>('desktop');

  useEffect(() => {
    const fetchSubmission = async () => {
      if (!id) return;
      const data = await api.submissions.getById(id);
      if (data) {
        setSubmission(data);
        setChecklist(data.securityChecklist);
      }
      setLoading(false);
    };
    fetchSubmission();
  }, [id]);

  const handleCheckToggle = (itemId: string) => {
    setChecklist(prev => prev.map(item => 
      item.id === itemId ? { ...item, checked: !item.checked } : item
    ));
  };

  const handleApprove = async () => {
    if (!submission) return;
    if (!checklist.every(i => !i.required || i.checked)) {
      alert("Please complete all required security checks.");
      return;
    }
    await api.submissions.updateStatus(submission.id, AppStatus.APPROVED);
    navigate('/reviews');
  };

  const handleReject = async () => {
    if (!submission) return;
    if (!rejectReason) return;
    await api.submissions.updateStatus(submission.id, AppStatus.REJECTED, rejectReason);
    navigate('/reviews');
  };

  if (loading) return <div className="p-10 flex justify-center"><div className="animate-spin w-8 h-8 border-4 border-blue-500 rounded-full border-t-transparent"></div></div>;
  if (!submission) return <div className="p-10 text-center">Submission not found</div>;

  const allChecksPassed = checklist.every(i => !i.required || i.checked);

  return (
    <div className="h-[calc(100vh-120px)] flex flex-col">
      {/* Header Toolbar */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-4">
          <Button variant="ghost" size="sm" onClick={() => navigate('/reviews')}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          <div>
            <h1 className="text-2xl font-bold flex items-center">
              {submission.appName}
              <Badge variant="outline" className="ml-3 text-sm">{submission.version}</Badge>
            </h1>
            <p className="text-sm text-slate-500">by {submission.developerName}</p>
          </div>
        </div>
        <div className="flex items-center space-x-3">
          <Button variant="outline" size="sm">
            <Download className="w-4 h-4 mr-2" />
            Download Source
          </Button>
          <Button 
            variant="destructive" 
            onClick={() => setShowRejectModal(true)}
          >
            <XCircle className="w-4 h-4 mr-2" />
            Reject
          </Button>
          <Button 
            variant="default"
            className="bg-green-600 hover:bg-green-700 text-white"
            onClick={handleApprove}
            disabled={!allChecksPassed}
          >
            <CheckCircle className="w-4 h-4 mr-2" />
            Approve
          </Button>
        </div>
      </div>

      {/* Main Split View */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-6 min-h-0">
        
        {/* Left Column: Metadata & Checklist */}
        <div className="space-y-6 overflow-y-auto pr-2 pb-10">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center text-lg">
                <ShieldAlert className="w-5 h-5 mr-2 text-blue-500" />
                Security Checklist
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {checklist.map((item) => (
                <div key={item.id} className="flex items-start space-x-3 p-3 rounded-lg border border-slate-100 bg-slate-50/50">
                  <input
                    type="checkbox"
                    id={item.id}
                    checked={item.checked}
                    onChange={() => handleCheckToggle(item.id)}
                    className="mt-1 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  />
                  <label htmlFor={item.id} className="text-sm font-medium leading-none cursor-pointer flex-1">
                    {item.label}
                    {item.required && <span className="ml-2 text-xs text-red-500 font-bold">*Required</span>}
                  </label>
                </div>
              ))}
              <div className="text-xs text-slate-500 pt-2">
                All required items must be checked to approve this submission.
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center text-lg">
                <FileJson className="w-5 h-5 mr-2 text-amber-500" />
                Manifest Data
              </CardTitle>
            </CardHeader>
            <CardContent>
              <pre className="text-xs bg-slate-900 text-slate-200 p-4 rounded-lg overflow-x-auto">
                {JSON.stringify(submission.manifest, null, 2)}
              </pre>
            </CardContent>
          </Card>

          <Card>
             <CardHeader className="pb-3">
               <CardTitle className="flex items-center text-lg">
                 <Activity className="w-5 h-5 mr-2 text-purple-500" />
                 Permissions Requested
               </CardTitle>
             </CardHeader>
             <CardContent>
                <div className="flex flex-wrap gap-2">
                  {submission.manifest.permissions.length > 0 ? (
                    submission.manifest.permissions.map(p => (
                      <Badge key={p} variant="secondary">{p}</Badge>
                    ))
                  ) : (
                    <span className="text-sm text-slate-500">No special permissions required.</span>
                  )}
                </div>
             </CardContent>
          </Card>
        </div>

        {/* Right Column: Sandbox Iframe */}
        <div className="lg:col-span-2 flex flex-col bg-slate-900 rounded-xl overflow-hidden shadow-2xl border border-slate-800">
          <div className="h-12 bg-slate-800 flex items-center justify-between px-4">
            <div className="flex items-center space-x-2">
              <div className="flex space-x-1.5">
                <div className="w-3 h-3 rounded-full bg-red-500" />
                <div className="w-3 h-3 rounded-full bg-yellow-500" />
                <div className="w-3 h-3 rounded-full bg-green-500" />
              </div>
              <div className="ml-4 px-3 py-1 bg-slate-950 rounded text-xs text-slate-400 font-mono w-64 truncate">
                {submission.previewUrl}
              </div>
            </div>
            <div className="flex space-x-2">
              <Button 
                size="sm" 
                variant={viewMode === 'desktop' ? 'secondary' : 'ghost'} 
                className="h-8 w-8 p-0"
                onClick={() => setViewMode('desktop')}
              >
                <Monitor className="w-4 h-4" />
              </Button>
              <Button 
                size="sm" 
                variant={viewMode === 'mobile' ? 'secondary' : 'ghost'}
                className="h-8 w-8 p-0"
                onClick={() => setViewMode('mobile')}
              >
                <Smartphone className="w-4 h-4" />
              </Button>
              <Button size="sm" variant="ghost" className="h-8 w-8 p-0">
                <ExternalLink className="w-4 h-4" />
              </Button>
            </div>
          </div>
          <div className="flex-1 bg-slate-100 flex items-center justify-center overflow-hidden relative">
            <div className={`transition-all duration-300 ${viewMode === 'mobile' ? 'w-[375px] h-[667px] shadow-2xl rounded-2xl border-8 border-slate-800' : 'w-full h-full'}`}>
              <iframe 
                src={submission.previewUrl} 
                className="w-full h-full bg-white"
                title="App Preview"
                sandbox="allow-scripts allow-same-origin" 
              />
            </div>
          </div>
        </div>
      </div>

      {/* Reject Modal */}
      {showRejectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle>Reject Submission</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-slate-500 mb-4">
                Please provide a reason for rejecting this submission. This will be sent to the developer.
              </p>
              <textarea
                className="w-full min-h-[100px] p-3 rounded-md border border-input bg-transparent text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                placeholder="Reason for rejection..."
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
              />
              <div className="flex justify-end space-x-2 mt-4">
                <Button variant="ghost" onClick={() => setShowRejectModal(false)}>Cancel</Button>
                <Button variant="destructive" onClick={handleReject} disabled={!rejectReason}>Confirm Rejection</Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};

export default ReviewDetail;