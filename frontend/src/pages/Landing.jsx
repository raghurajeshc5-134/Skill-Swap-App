import React from 'react';
import { Link } from 'react-router-dom';
import { Users, ArrowRight, Star, Shield, Zap } from 'lucide-react';

const Landing = () => {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary-blue to-primary-teal text-white py-20">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h1 className="text-5xl font-bold mb-6">
            Learn New Skills by 
            <span className="block">Teaching What You Know</span>
          </h1>
          <p className="text-xl mb-8 max-w-2xl mx-auto">
            SkillSwap connects people who want to learn with those who can teach. 
            Exchange skills, build connections, and grow together.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link 
              to="/register" 
              className="bg-white text-primary-blue px-8 py-4 rounded-2xl font-semibold hover:bg-gray-100 transition-colors flex items-center justify-center"
            >
              Get Started Free <ArrowRight className="ml-2" size={20} />
            </Link>
            <Link 
              to="/login" 
              className="border-2 border-white text-white px-8 py-4 rounded-2xl font-semibold hover:bg-white hover:text-primary-blue transition-colors"
            >
              Sign In
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-center text-text-dark mb-4">
            How SkillSwap Works
          </h2>
          <p className="text-gray-600 text-center mb-12 max-w-2xl mx-auto">
            Our platform makes skill exchange simple, secure, and rewarding
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white rounded-2xl shadow-lg p-8 text-center hover:shadow-xl transition-shadow">
              <div className="bg-blue-100 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Users className="text-primary-blue" size={32} />
              </div>
              <h3 className="text-xl font-semibold text-text-dark mb-4">Find Your Match</h3>
              <p className="text-gray-600">
                Connect with people who have the skills you need and need the skills you have.
              </p>
            </div>

            <div className="bg-white rounded-2xl shadow-lg p-8 text-center hover:shadow-xl transition-shadow">
              <div className="bg-teal-100 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Zap className="text-primary-teal" size={32} />
              </div>
              <h3 className="text-xl font-semibold text-text-dark mb-4">Schedule Sessions</h3>
              <p className="text-gray-600">
                Book skill exchange sessions at mutually convenient times.
              </p>
            </div>

            <div className="bg-white rounded-2xl shadow-lg p-8 text-center hover:shadow-xl transition-shadow">
              <div className="bg-amber-100 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Star className="text-amber-500" size={32} />
              </div>
              <h3 className="text-xl font-semibold text-text-dark mb-4">Build Reputation</h3>
              <p className="text-gray-600">
                Earn reviews and ratings as you help others learn and grow.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-gray-50 py-16">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold text-text-dark mb-4">
            Ready to Start Your Skill Exchange Journey?
          </h2>
          <p className="text-gray-600 mb-8">
            Join thousands of learners and teachers exchanging skills right now.
          </p>
          <Link 
            to="/register" 
            className="bg-primary-blue text-white px-8 py-4 rounded-2xl font-semibold hover:bg-blue-700 transition-colors inline-flex items-center"
          >
            Create Your Free Account <ArrowRight className="ml-2" size={20} />
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Landing;