   async function runModel() {
            // 1. Get Inputs
            const p = {
                age: parseInt(document.getElementById('age').value),
                sex: document.getElementById('sex').value,
                sbp: parseInt(document.getElementById('sbp').value),
                dbp: parseInt(document.getElementById('dbp').value),
                chf: document.getElementById('chf').checked,
                hypertension: document.getElementById('hypertension').checked,
                diabetes: document.getElementById('diabetes').checked,
                af: document.getElementById('af').checked,
                priorStroke: document.getElementById('priorStroke').checked,
                smoker: document.getElementById('smoker').checked,
                pad: document.getElementById('pad').checked,
                weakness: document.getElementById('weakness').checked,
                duration: parseInt(document.getElementById('duration').value)
            };

            // 2. Deterministic Algorithms
            let cha = (p.chf?1:0) + (p.hypertension?1:0) + (p.age>=75?2:p.age>=65?1:0) + (p.diabetes?1:0) + (p.priorStroke?2:0) + (p.pad?1:0) + (p.sex==='female'?1:0);
            
            let abcd = (p.age>=60?1:0) + (p.sbp>=140||p.dbp>=90?1:0) + (p.weakness?2:0) + (p.duration>=60?2:p.duration>=10?1:0) + (p.diabetes?1:0);
            
            let essen = (p.age>75?2:p.age>=65?1:0) + (p.hypertension?1:0) + (p.diabetes?1:0) + (p.pad?1:0) + (p.smoker?1:0) + (p.priorStroke?1:0);

            let composite = Math.round(((cha/9 + abcd/7 + essen/9) / 3) * 100);

            // 3. Display Results
            document.getElementById('res-cha').innerText = cha + "/9";
            document.getElementById('res-abcd').innerText = abcd + "/7";
            document.getElementById('res-essen').innerText = essen + "/9";
            document.getElementById('res-comp').innerText = composite + "% Risk";
            document.getElementById('resultsSection').classList.remove('results-hidden');

            // 4. Trigger AI Reasoning Placeholder 
            // (You would insert your Gemini API fetch call here)
            document.getElementById('ai-content').innerHTML = `<em>Generating clinical report for Patient (Age: ${p.age})...</em>`;

            
            const scores = { cha, abcd, essen, composite };
            const reasoning = await getAIReasoning(p, scores);
            const cleanHTML = marked.parse(reasoning);
            // Display the result (formatted for better readability)
            document.getElementById('ai-content').innerHTML = cleanHTML;
        }

        async function getAIReasoning(patientData, scores) {
    const API_KEY = "AIzaSyCztXcxWUCD04CZqfsCGBW-CqC2v9qbC6I"; // Replace with your actual key
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent`;

    // Formatting the prompt to match your project flow
    const prompt = `
        You are a clinical assistant. Analyze these stroke risk scores:
        Patient: Age ${patientData.age}, SBP ${patientData.sbp}, Diabetes: ${patientData.diabetes}, AF: ${patientData.af}.
        Scores: 
        - CHA2DS2-VASc: ${scores.cha}/9
        - ABCD2: ${scores.abcd}/7
        - Essen: ${scores.essen}/9
        - Composite Risk: ${scores.composite}%
        
        Provide a structured clinical report including: 
        1. Risk Level
        2. Primary Risk Driver
        3. Annual Probability
        4. Recommendations
        Keep the tone professional and clinical.
    `;

    const requestBody = {
        contents: [{
            parts: [{ text: prompt }]
        }]
    };

    try {
        const response = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json',
                'x-goog-api-key': `${API_KEY}`
             },
            body: JSON.stringify(requestBody)
        });

        const data = await response.json();
        
        // Extract the text from Gemini's response structure
        if (data.candidates && data.candidates[0].content.parts[0].text) {
            return data.candidates[0].content.parts[0].text;
        } else {
            return "Error: Unable to parse AI response.";
        }
    } catch (error) {
        console.error("API Error:", error);
        return "Failed to connect to the reasoning engine. Please check your API key.";
    }
}
