/* ==========================================================================
   Continuum Capital - App Logic
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    // ----------------------------------------------------------------------
    // Mobile Navigation Drawer Toggle
    // ----------------------------------------------------------------------
    const menuToggle = document.querySelector('.menu-toggle');
    const drawerClose = document.querySelector('.drawer-close');
    const mobileDrawer = document.querySelector('.mobile-drawer');
    const mobileLinks = document.querySelectorAll('.mobile-nav-link');

    const openDrawer = () => {
        mobileDrawer.classList.add('active');
        document.body.style.overflow = 'hidden'; // Prevent background scrolling
    };

    const closeDrawer = () => {
        mobileDrawer.classList.remove('active');
        document.body.style.overflow = '';
    };

    if (menuToggle && mobileDrawer) {
        menuToggle.addEventListener('click', openDrawer);
    }

    if (drawerClose) {
        drawerClose.addEventListener('click', closeDrawer);
    }

    mobileLinks.forEach(link => {
        link.addEventListener('click', closeDrawer);
    });


    // ----------------------------------------------------------------------
    // FAQ Accordion
    // ----------------------------------------------------------------------
    const accordionTriggers = document.querySelectorAll('.accordion-trigger');

    accordionTriggers.forEach(trigger => {
        trigger.addEventListener('click', () => {
            const item = trigger.parentElement;
            const content = trigger.nextElementSibling;
            const isActive = item.classList.contains('active');

            // Close all other accordion items
            document.querySelectorAll('.accordion-item').forEach(otherItem => {
                otherItem.classList.remove('active');
                otherItem.querySelector('.accordion-content').style.maxHeight = null;
            });

            if (!isActive) {
                item.classList.add('active');
                // Set max-height to the scrollHeight to animate smooth transition
                content.style.maxHeight = content.scrollHeight + 'px';
            }
        });
    });


    // ----------------------------------------------------------------------
    // ROI Calculator Logic
    // ----------------------------------------------------------------------
    const calcSlider = document.getElementById('calc-slider');
    const calcAmountInput = document.getElementById('calc-amount-input');
    const activeTierName = document.getElementById('active-tier-name');
    
    const resultDailyRate = document.getElementById('result-daily-rate');
    const resultDailyPayout = document.getElementById('result-daily-payout');
    const resultWeeklyPayout = document.getElementById('result-weekly-payout');
    const resultCycleLength = document.getElementById('result-cycle-length');
    const cycleLengthLabel = document.getElementById('cycle-length-label');
    const resultTotalPayout = document.getElementById('result-total-payout');
    const roiPercentage = document.getElementById('roi-percentage');
    const principalReturnDesc = document.getElementById('principal-return-desc');
    
    // Toggle program buttons
    const programToggles = document.querySelectorAll('[data-calc-program]');
    let activeProgram = 'passive'; // Default program

    programToggles.forEach(toggle => {
        toggle.addEventListener('click', () => {
            programToggles.forEach(btn => btn.classList.remove('active'));
            toggle.classList.add('active');
            activeProgram = toggle.getAttribute('data-calc-program');
            updateCalculator();
        });
    });

    // Synced inputs (Slider <-> Number Input)
    if (calcSlider && calcAmountInput) {
        calcSlider.addEventListener('input', (e) => {
            calcAmountInput.value = e.target.value;
            updateCalculator();
        });

        calcAmountInput.addEventListener('input', (e) => {
            let val = parseInt(e.target.value, 10);
            if (!isNaN(val)) {
                if (val > 200000) {
                    val = 200000;
                    calcAmountInput.value = val;
                }
                calcSlider.value = val;
                updateCalculator();
            }
        });

        calcAmountInput.addEventListener('change', (e) => {
            let val = parseInt(e.target.value, 10);
            if (isNaN(val) || val < 500) {
                val = 500;
            } else if (val > 200000) {
                val = 200000;
            }
            calcAmountInput.value = val;
            calcSlider.value = val;
            updateCalculator();
        });
    }

    function updateCalculator() {
        const principal = parseFloat(calcAmountInput.value || 10000);
        let dailyRate = 0.02; // Default Starter
        let tierName = 'Starter';
        let tierClass = 'starter';

        // 1. Determine Tier and Rates based on Investment Amount
        if (principal >= 30000) {
            dailyRate = 0.04; // 4% daily
            tierName = 'Master';
            tierClass = 'master';
        } else if (principal >= 10000) {
            dailyRate = 0.03; // 3% daily
            tierName = 'Professional';
            tierClass = 'professional';
        }

        // Update active tier badge
        activeTierName.textContent = tierName;
        activeTierName.className = `badge-tier ${tierClass}`;
        resultDailyRate.textContent = `${(dailyRate * 100).toFixed(1)}%`;

        // Format Currency Helper
        const formatCurrency = (amount) => {
            return '$' + amount.toLocaleString('en-US', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            });
        };

        // 2. Perform Calculations based on selected Program
        if (activeProgram === 'passive') {
            // Passive Income Program
            // Cycle: 20 weeks (100 trading days)
            // Daily returns are paid out to external wallet, no compounding.
            const tradingDays = 100;
            const cycleWeeks = 20;

            const dailyPayout = principal * dailyRate;
            const weeklyPayout = dailyPayout * 5; // 5 trading days a week
            const totalProfit = dailyPayout * tradingDays;
            const totalReturn = principal + totalProfit;
            const roiPct = ((totalProfit / principal) * 100).toFixed(0);

            // Update UI values
            resultDailyPayout.textContent = formatCurrency(dailyPayout);
            resultWeeklyPayout.textContent = formatCurrency(weeklyPayout);
            cycleLengthLabel.textContent = "Cycle Duration";
            resultCycleLength.textContent = `${cycleWeeks} Weeks (100 Trading Days)`;
            resultTotalPayout.textContent = formatCurrency(totalReturn);
            roiPercentage.textContent = `+${roiPct}% ROI`;
            roiPercentage.style.backgroundColor = 'var(--color-success-light)';
            roiPercentage.style.color = 'var(--color-success)';
            
            principalReturnDesc.innerHTML = `Your initial capital of <strong>${formatCurrency(principal)}</strong> will be returned to your wallet at the end of the 20-week cycle.`;
        } else {
            // Compounding Growth Program
            // Cycle: 4 weeks minimum (20 trading days)
            // Earnings are reinvested and compounded daily.
            const tradingDays = 20; // 4 weeks
            const cycleWeeks = 4;

            // Compound Formula: A = P(1 + r)^t
            const totalReturn = principal * Math.pow((1 + dailyRate), tradingDays);
            const totalProfit = totalReturn - principal;
            const roiPct = ((totalProfit / principal) * 100).toFixed(0);
            
            // Initial (first-day) payouts for representation
            const initialDailyPayout = principal * dailyRate;
            const initialWeeklyPayout = principal * (Math.pow((1 + dailyRate), 5) - 1);

            // Update UI values
            resultDailyPayout.textContent = `${formatCurrency(initialDailyPayout)} (Day 1)`;
            resultWeeklyPayout.textContent = `${formatCurrency(initialWeeklyPayout)} (Week 1)`;
            cycleLengthLabel.textContent = "Min Cycle Duration";
            resultCycleLength.textContent = `${cycleWeeks} Weeks (20 Trading Days)`;
            resultTotalPayout.textContent = formatCurrency(totalReturn);
            roiPercentage.textContent = `+${roiPct}% Compounded`;
            roiPercentage.style.backgroundColor = 'var(--color-primary-light)';
            roiPercentage.style.color = 'var(--color-primary-dark)';

            principalReturnDesc.innerHTML = `Your compounded balance grows to <strong>${formatCurrency(totalReturn)}</strong> in 4 weeks. You can request a full withdrawal (principal + profit) anytime after the lock-in.`;
        }
    }

    // Run calculator on initial load
    updateCalculator();


    // ----------------------------------------------------------------------
    // Short-cut handlers (Select Program Buttons & Tier Buttons)
    // ----------------------------------------------------------------------
    
    // Select Program from Hero/Program Cards
    const selectProgramCta = document.querySelectorAll('.program-cta');
    selectProgramCta.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const program = btn.getAttribute('data-program');
            const targetToggle = document.querySelector(`[data-calc-program="${program}"]`);
            if (targetToggle) {
                targetToggle.click();
            }
        });
    });

    // Select Plan Tiers
    const selectPlanBtns = document.querySelectorAll('.select-plan-btn');
    selectPlanBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const minVal = btn.getAttribute('data-tier-min');
            if (calcAmountInput && calcSlider) {
                calcAmountInput.value = minVal;
                calcSlider.value = minVal;
                updateCalculator();
                
                // Update dropdown selects in contact form
                const investmentSelect = document.getElementById('investment-target');
                if (investmentSelect) {
                    if (minVal == 500) investmentSelect.value = 'starter';
                    if (minVal == 10000) investmentSelect.value = 'professional';
                    if (minVal == 30000) investmentSelect.value = 'master';
                }
            }
        });
    });


    // ----------------------------------------------------------------------
    // Referral Link Generator
    // ----------------------------------------------------------------------
    const walletAddressInput = document.getElementById('wallet-address-input');
    const generateLinkBtn = document.getElementById('generate-link-btn');
    const referralLinkResult = document.getElementById('referral-link-result');
    const linkTextVal = document.getElementById('link-text-val');
    const copyLinkBtn = document.getElementById('copy-link-btn');

    if (generateLinkBtn && walletAddressInput) {
        generateLinkBtn.addEventListener('click', () => {
            const address = walletAddressInput.value.trim();
            if (address.length === 0) {
                alert('Please enter a valid wallet address to generate your referral link.');
                return;
            }
            
            // Clean/Truncate address for visual output
            const displayAddress = address.length > 12 
                ? address.substring(0, 6) + '...' + address.substring(address.length - 4)
                : address;

            const mockLink = `https://continuumcapital.com/?ref=${address}`;
            
            linkTextVal.textContent = mockLink;
            referralLinkResult.classList.remove('hidden');
        });
    }

    if (copyLinkBtn && linkTextVal) {
        copyLinkBtn.addEventListener('click', () => {
            const linkText = linkTextVal.textContent;
            navigator.clipboard.writeText(linkText).then(() => {
                const originalText = copyLinkBtn.textContent;
                copyLinkBtn.textContent = 'Copied!';
                copyLinkBtn.style.backgroundColor = 'var(--color-success)';
                copyLinkBtn.style.color = '#ffffff';
                
                setTimeout(() => {
                    copyLinkBtn.textContent = originalText;
                    copyLinkBtn.style.backgroundColor = '';
                    copyLinkBtn.style.color = '';
                }, 2000);
            }).catch(err => {
                console.error('Failed to copy: ', err);
            });
        });
    }


    // ----------------------------------------------------------------------
    // Contact Form Handler
    // ----------------------------------------------------------------------
    const leadForm = document.getElementById('lead-form');
    const formSuccessAlert = document.getElementById('form-success-alert');

    if (leadForm) {
        leadForm.addEventListener('submit', (e) => {
            e.preventDefault();

            // Simulate form submission to backend
            const submitBtn = leadForm.querySelector('.form-submit-btn');
            const originalBtnText = submitBtn.textContent;
            
            submitBtn.disabled = true;
            submitBtn.textContent = 'Submitting Request...';

            setTimeout(() => {
                submitBtn.disabled = false;
                submitBtn.textContent = originalBtnText;

                // Show success message
                formSuccessAlert.classList.remove('hidden');
                
                // Clear input fields
                leadForm.reset();

                // Smooth scroll to success message
                formSuccessAlert.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

                // Hide success message after 7 seconds
                setTimeout(() => {
                    formSuccessAlert.classList.add('hidden');
                }, 7000);

            }, 1200); // 1.2s delay to feel like a premium API request
        });
    }
});
