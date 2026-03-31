import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { toast } from 'sonner';

const OnboardingWizard = () => {
  const [step, setStep] = useState(1);
  const [plans, setPlans] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [tenantId, setTenantId] = useState(null);
  const [formData, setFormData] = useState({
    slug: '',
    business_name: '',
    business_type: 'restaurant',
    email: '',
    phone: '',
    tagline: '',
    description: '',
    selected_template: null,
    selected_plan: null,
  });
  const navigate = useNavigate();

  useEffect(() => {
    fetchPlansAndTemplates();
  }, []);

  const fetchPlansAndTemplates = async () => {
    try {
      const [plansRes, templatesRes] = await Promise.all([
        api.get('/onboarding/plans'),
        api.get('/onboarding/templates'),
      ]);
      setPlans(plansRes.data);
      setTemplates(templatesRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleStep1 = async () => {
    if (!formData.slug || !formData.business_name) {
      toast.error('Please fill all required fields');
      return;
    }

    try {
      const response = await api.post('/onboarding/tenant', {
        slug: formData.slug,
        business_name: formData.business_name,
        business_type: formData.business_type,
        email: formData.email,
        phone: formData.phone,
      });
      setTenantId(response.data.id);
      toast.success('Tenant created!');
      setStep(2);
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to create tenant');
    }
  };

  const handleStep2 = async () => {
    try {
      await api.patch(`/onboarding/tenant/${tenantId}`, {
        tagline: formData.tagline,
        description: formData.description,
      });
      setStep(3);
    } catch (error) {
      toast.error('Failed to update details');
    }
  };

  const handleStep3 = () => {
    if (!formData.selected_template) {
      toast.error('Please select a template');
      return;
    }
    setStep(4);
  };

  const handleComplete = async () => {
    if (!formData.selected_plan) {
      toast.error('Please select a plan');
      return;
    }

    try {
      await api.post(`/onboarding/tenant/${tenantId}/complete`, null, {
        params: { plan_id: formData.selected_plan },
      });
      toast.success('🎉 Onboarding complete! Welcome to TableOS');
      navigate('/admin');
    } catch (error) {
      toast.error('Failed to complete onboarding');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 to-blue-100 p-4">
      <div className="max-w-4xl mx-auto py-12">
        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-2">
            {[1, 2, 3, 4].map((s) => (
              <div
                key={s}
                className={`w-1/4 h-2 rounded-full mx-1 ${
                  s <= step ? 'bg-teal-600' : 'bg-gray-300'
                }`}
              />
            ))}
          </div>
          <p className="text-center text-sm text-gray-600">Step {step} of 4</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>
              {step === 1 && 'Step 1: Business Details'}
              {step === 2 && 'Step 2: Tell us more'}
              {step === 3 && 'Step 3: Choose Layout'}
              {step === 4 && 'Step 4: Select Plan'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {/* Step 1: Basic Details */}
            {step === 1 && (
              <div className="space-y-4">
                <Input
                  name="business_name"
                  placeholder="Business Name"
                  value={formData.business_name}
                  onChange={handleChange}
                  required
                />
                <Input
                  name="slug"
                  placeholder="URL Slug (e.g., my-restaurant)"
                  value={formData.slug}
                  onChange={handleChange}
                  required
                />
                <Input
                  name="email"
                  type="email"
                  placeholder="Business Email"
                  value={formData.email}
                  onChange={handleChange}
                />
                <Input
                  name="phone"
                  placeholder="Business Phone"
                  value={formData.phone}
                  onChange={handleChange}
                />
                <Button onClick={handleStep1} className="w-full">
                  Continue
                </Button>
              </div>
            )}

            {/* Step 2: Additional Info */}
            {step === 2 && (
              <div className="space-y-4">
                <Input
                  name="tagline"
                  placeholder="Tagline (e.g., Best Pizza in Town)"
                  value={formData.tagline}
                  onChange={handleChange}
                />
                <textarea
                  name="description"
                  placeholder="Description"
                  value={formData.description}
                  onChange={handleChange}
                  className="w-full p-3 border rounded-md"
                  rows="4"
                />
                <div className="flex gap-3">
                  <Button variant="outline" onClick={() => setStep(1)} className="w-full">
                    Back
                  </Button>
                  <Button onClick={handleStep2} className="w-full">
                    Continue
                  </Button>
                </div>
              </div>
            )}

            {/* Step 3: Template Selection */}
            {step === 3 && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {templates.map((template) => (
                    <div
                      key={template.id}
                      onClick={() =>
                        setFormData({ ...formData, selected_template: template.id })
                      }
                      className={`p-4 border-2 rounded-lg cursor-pointer transition ${
                        formData.selected_template === template.id
                          ? 'border-teal-600 bg-teal-50'
                          : 'border-gray-200 hover:border-teal-300'
                      }`}
                    >
                      <div className="h-32 bg-gray-100 rounded mb-3 flex items-center justify-center">
                        <span className="text-gray-400 text-xs">Preview</span>
                      </div>
                      <h3 className="font-semibold text-sm">{template.name}</h3>
                      <p className="text-xs text-gray-600">{template.description}</p>
                    </div>
                  ))}
                </div>
                <div className="flex gap-3">
                  <Button variant="outline" onClick={() => setStep(2)} className="w-full">
                    Back
                  </Button>
                  <Button onClick={handleStep3} className="w-full">
                    Continue
                  </Button>
                </div>
              </div>
            )}

            {/* Step 4: Plan Selection */}
            {step === 4 && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {plans.map((plan) => (
                    <div
                      key={plan.id}
                      onClick={() =>
                        setFormData({ ...formData, selected_plan: plan.id })
                      }
                      className={`p-6 border-2 rounded-lg cursor-pointer transition ${
                        formData.selected_plan === plan.id
                          ? 'border-teal-600 bg-teal-50'
                          : 'border-gray-200 hover:border-teal-300'
                      }`}
                    >
                      <h3 className="font-bold text-lg mb-2">{plan.name}</h3>
                      <div className="text-2xl font-bold text-teal-600 mb-4">
                        ₹{(plan.price_monthly / 100).toFixed(0)}
                        <span className="text-sm text-gray-600">/month</span>
                      </div>
                      <ul className="space-y-2 text-sm text-gray-600">
                        <li>✓ {plan.max_tables} Tables</li>
                        <li>✓ {plan.max_menu_items} Menu Items</li>
                        <li>✓ {plan.max_staff} Staff</li>
                      </ul>
                    </div>
                  ))}
                </div>
                <div className="flex gap-3">
                  <Button variant="outline" onClick={() => setStep(3)} className="w-full">
                    Back
                  </Button>
                  <Button onClick={handleComplete} className="w-full">
                    Complete Setup
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default OnboardingWizard;