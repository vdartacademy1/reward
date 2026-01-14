import React from 'react';
import { User } from '../types';

interface Props {
  user: User;
  onChoose: (mode: 'monthly' | 'annual') => void;
}

const PostLoginSplash: React.FC<Props> = ({ user, onChoose }) => {
  return (
    <div className="min-h-screen bg-white text-slate-800">
      <header className="max-w-7xl mx-auto py-6 px-6 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <img src="/vdart-logo.png" alt="VDart" className="w-36 h-auto" onError={(e)=>{(e.currentTarget as HTMLImageElement).src='https://www.vdart.com/wp-content/uploads/2020/02/vdart.svg'}} />
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 pb-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
          <div>
            <h1 className="text-3xl md:text-4xl font-extrabold leading-tight">VDart Digital: Transforming Businesses Through Digital Excellence</h1>
            <p className="mt-4 text-slate-600">Our specialized digital services division, VDart Digital, delivers exceptional digital services to our clients, empowering them to revolutionize their businesses. Our customer-centric approach and technical expertise create tailored remedies for organizational challenges, optimizing costs and maximizing efficacy.</p>

            <section className="mt-8">
              <h2 className="text-xl font-bold text-indigo-600">Mission & Vision</h2>
              <p className="mt-3 text-slate-600">Our mission is to empower every employee to feel recognized, motivated, and part of a thriving culture. We envision a workplace where appreciation fuels performance and engagement creates long-term impact across teams.</p>
            </section>

            <section className="mt-6">
              <h2 className="text-xl font-bold text-indigo-600">Appreciation, Recognition & Engagement</h2>
              <div className="mt-3 text-slate-600 space-y-2">
                <p><strong>Appreciation:</strong> Timely, sincere appreciation for everyday contributions.</p>
                <p><strong>Recognition:</strong> Structured awards to surface and reward exceptional work.</p>
                <p><strong>Engagement:</strong> Data-informed programs that keep teams aligned and motivated.</p>
              </div>
            </section>

            <section className="mt-8">
              <h3 className="text-lg font-semibold">How it works</h3>
              <ul className="list-disc pl-5 mt-3 text-slate-600 space-y-2">
                <li>Monthly awards capture recent contributions and peer nominations.</li>
                <li>Annual awards reflect long-term performance and leadership across the year.</li>
                <li>Certain awards are data-driven and administered by HR/Leadership.</li>
              </ul>
            </section>

            <div className="mt-8">
              <p className="text-sm text-slate-400">Choose a flow to continue</p>
              <div className="mt-4 flex flex-col sm:flex-row gap-3">
                <button
                  onClick={() => onChoose('monthly')}
                  className="flex-1 bg-indigo-600 text-white py-3 rounded-md font-semibold hover:bg-indigo-700 transition"
                >
                  Monthly Rewards
                </button>

                <button
                  onClick={() => onChoose('annual')}
                  className="flex-1 border border-slate-200 text-slate-800 py-3 rounded-md font-semibold hover:bg-slate-50 transition"
                >
                  Annual Rewards
                </button>
              </div>
            </div>
          </div>

          <aside className="order-first lg:order-last">
            <div className="aspect-[16/20] bg-white rounded-lg overflow-hidden flex items-center justify-center p-2">
              <img
                src="https://www.siddahmed.com/wp-content/uploads/elementor/thumbs/sidd-ahmed-Quote-Book-Ready-For-Print-r8rf0bszzqx7qllmpdwmuf4nbss48ebu5not5xa5mo.png"
                alt="Login splash"
                className="w-full h-full object-contain"
              />
            </div>

            <div className="mt-6 text-sm text-slate-500">
              <p><strong>Note:</strong> Monthly flow opens the monthly rewards section for this month's top performers. Annual opens the annual Credo awards section.</p>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
};

export default PostLoginSplash;
