import type {MetricType} from 'web-vitals';

// web-vitals v4+ replaced FID with INP (Interaction to Next Paint) and renamed getXXX to onXXX.
const reportWebVitals = (onPerfEntry?: (metric: MetricType) => void) => {
    if (onPerfEntry) {
        void import('web-vitals').then(({onCLS, onINP, onFCP, onLCP, onTTFB}) => {
            onCLS(onPerfEntry);
            onINP(onPerfEntry);
            onFCP(onPerfEntry);
            onLCP(onPerfEntry);
            onTTFB(onPerfEntry);
        });
    }
};

export default reportWebVitals;
