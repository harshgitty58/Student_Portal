import { useEffect, useState } from 'react';
import { getAllCourses, enrollCourse, dropCourse, getMyEnrollments } from '../../api';
import { LoadingSpinner, PageHeader, Badge } from '../../components/common/UIComponents';
import toast from 'react-hot-toast';
import { BookOpen, Users, Award, Plus, Minus } from 'lucide-react';

export default function StudentCourses() {
  const [courses, setCourses] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('all'); // all | enrolled

  useEffect(() => {
    Promise.all([getAllCourses(), getMyEnrollments()])
      .then(([c, e]) => { setCourses(c.data.data || []); setEnrollments(e.data.data || []); })
      .finally(() => setLoading(false));
  }, []);

  const handleEnroll = async (courseId) => {
    try {
      await enrollCourse({ courseId });
      const [c, e] = await Promise.all([getAllCourses(), getMyEnrollments()]);
      setCourses(c.data.data); setEnrollments(e.data.data);
      toast.success('Enrolled successfully!');
    } catch (err) { toast.error(err.response?.data?.message || 'Enrollment failed'); }
  };

  const handleDrop = async (courseId) => {
    const enr = enrollments.find(e => e.courseId === courseId && e.status === 'ACTIVE');
    if (!enr) return;
    try {
      await dropCourse(enr.id);
      const [c, e] = await Promise.all([getAllCourses(), getMyEnrollments()]);
      setCourses(c.data.data); setEnrollments(e.data.data);
      toast.success('Course dropped');
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  if (loading) return <LoadingSpinner />;

  const enrolledIds = new Set(enrollments.filter(e => e.status === 'ACTIVE').map(e => e.courseId));
  const displayed = tab === 'enrolled' ? courses.filter(c => enrolledIds.has(c.id)) : courses;

  return (
    <div className="space-y-6">
      <PageHeader title="Courses" subtitle={`${courses.length} courses available`} />

      {/* Tab */}
      <div className="flex gap-2">
        {['all', 'enrolled'].map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-xl text-sm font-semibold capitalize transition-all shadow-sm ${tab === t ? 'bg-primary-600 text-white' : 'bg-white/80 border border-slate-200 text-slate-700 hover:text-slate-900'}`}>
            {t === 'enrolled' ? `Enrolled (${enrolledIds.size})` : 'All Courses'}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {displayed.map(c => {
          const isEnrolled = enrolledIds.has(c.id);
          return (
            <div key={c.id} className="glass rounded-2xl p-5 border border-slate-200/80 hover:border-primary-500/50 transition-all duration-200 flex flex-col gap-3 shadow-sm">
              <div className="flex items-start justify-between">
                <div>
                  <span className="badge-info text-xs">{c.code}</span>
                  <h3 className="text-slate-900 font-bold mt-1.5 text-sm">{c.name}</h3>
                </div>
                {isEnrolled && <Badge status="ACTIVE" />}
              </div>
              <p className="text-slate-600 text-xs line-clamp-2 font-medium">{c.description}</p>
              <div className="grid grid-cols-3 gap-2 text-xs text-slate-600 font-medium">
                <div className="flex items-center gap-1"><Award size={12} /> {c.credits} Credits</div>
                <div className="flex items-center gap-1"><Users size={12} /> {c.enrolledCount}/{c.maxStudents}</div>
                <div className="flex items-center gap-1"><BookOpen size={12} /> {c.semester}</div>
              </div>
              <p className="text-slate-600 text-xs font-medium">👨‍🏫 {c.instructor}</p>
              <button
                onClick={() => isEnrolled ? handleDrop(c.id) : handleEnroll(c.id)}
                className={`w-full flex items-center justify-center gap-2 py-2 rounded-xl text-sm font-semibold transition-all ${
                  isEnrolled
                    ? 'btn-danger'
                    : 'btn-primary'
                }`}>
                {isEnrolled ? <><Minus size={14} /> Drop Course</> : <><Plus size={14} /> Enroll</>}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
