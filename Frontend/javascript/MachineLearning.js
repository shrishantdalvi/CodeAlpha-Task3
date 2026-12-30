
document.addEventListener("DOMContentLoaded", async () => {

    const API_URL = "https://codealpha-task3-1.onrender.com/tree";


// Retrieve measurements from Smart Classification
const savedMeasurements = localStorage.getItem(
    "irisMeasurements"
);

const savedPrediction = localStorage.getItem(
    "irisPrediction"
);

let currentMeasurements = null;

if (savedMeasurements) {
    currentMeasurements = JSON.parse(savedMeasurements);

    console.log(
        "Retrieved Measurements:",
        currentMeasurements
    );

    console.log(
        "Previously Predicted Species:",
        savedPrediction
    );

} else {
    console.log("No previous classification found.");
}


    const treeContainer = document.getElementById(
        "decisionTreeContainer"
    );

    const loadingMessage = document.getElementById(
        "treeLoadingMessage"
    );

    const totalNodesElement = document.getElementById(
        "totalNodes"
    );

    const treeDepthElement = document.getElementById(
        "treeDepth"
    );

    try {

        // Fetch complete trained tree from backend
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Unable to fetch trained tree.");
        }

        const treeData = await response.json();

        console.log("Complete Trained Tree:", treeData);

        // Update model statistics
        totalNodesElement.textContent = treeData.tree_node_count;
        treeDepthElement.textContent = treeData.tree_max_depth;

        // Create node lookup map
        const nodeMap = new Map();

        treeData.nodes.forEach(node => {
            nodeMap.set(node.node_id, node);
        });

        // Create tree node recursively
        function createTreeNode(nodeId) {

            const node = nodeMap.get(nodeId);

            if (!node) {
                return document.createElement("div");
            }

            const wrapper = document.createElement("div");
            wrapper.className = "tree-node";

            const card = document.createElement("div");
            card.className = node.is_leaf
                ? "tree-card leaf-node"
                : "tree-card decision-node";

            card.dataset.nodeId = node.node_id;

            const nodeTitle = document.createElement("strong");

            nodeTitle.textContent = node.is_leaf
                ? `Leaf Node ${node.node_id}`
                : `Decision Node ${node.node_id}`;

            card.appendChild(nodeTitle);

            const condition = document.createElement("p");

            condition.textContent = node.is_leaf
                ? `Prediction: ${node.predicted_class}`
                : `${node.feature} ≤ ${node.threshold.toFixed(2)}?`;

            card.appendChild(condition);

            const samples = document.createElement("small");

            samples.textContent = `Samples: ${node.samples}`;

            card.appendChild(samples);

            wrapper.appendChild(card);

            // Leaf node has no children
            if (node.is_leaf) {
                return wrapper;
            }

            // Create child branches
            const children = document.createElement("div");
            children.className = "tree-children";

            const leftBranch = document.createElement("div");
            leftBranch.className = "tree-branch";
            leftBranch.dataset.parentNode = node.node_id;
            leftBranch.dataset.direction = "Left";

            const leftLabel = document.createElement("span");
            leftLabel.className = "branch-label";
            leftLabel.textContent = "YES · Left";

            leftBranch.appendChild(leftLabel);
            leftBranch.appendChild(
                createTreeNode(node.left_child)
            );

            const rightBranch = document.createElement("div");
            rightBranch.className = "tree-branch";
            rightBranch.dataset.parentNode = node.node_id;
            rightBranch.dataset.direction = "Right";

            const rightLabel = document.createElement("span");
            rightLabel.className = "branch-label";
            rightLabel.textContent = "NO · Right";

            rightBranch.appendChild(rightLabel);
            rightBranch.appendChild(
                createTreeNode(node.right_child)
            );

            children.appendChild(leftBranch);
            children.appendChild(rightBranch);

            wrapper.appendChild(children);

            return wrapper;
        }

        // Render from root node (node 0)
        treeContainer.innerHTML = "";

        const treeWrapper = document.createElement("div");
        treeWrapper.className = "tree-wrapper";

        treeWrapper.appendChild(createTreeNode(0));

        treeContainer.appendChild(treeWrapper);


        // =====================================
        // FETCH ACTUAL USER DECISION PATH
        // =====================================

        if (currentMeasurements) {

            const predictionResponse = await fetch(
                "https://codealpha-task3-1.onrender.com/predict",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(currentMeasurements)
                }
            );

            if (!predictionResponse.ok) {
                throw new Error("Unable to fetch decision path.");
            }

            const predictionData = await predictionResponse.json();


            // =====================================
            // DISPLAY DECISION PATH IN EXPLORER
            // =====================================

            const pathContainer = document.getElementById(
                "pathExplorerContainer"
            );

            pathContainer.innerHTML = "";

            const pathHeading = document.createElement("h3");
            pathHeading.textContent = "Your Classification Journey";

            pathContainer.appendChild(pathHeading);

            // Display each decision
            predictionData.decision_path.forEach((step, index) => {

                const stepElement = document.createElement("p");

                stepElement.textContent =
                    `${index + 1}. ${step}`;

                pathContainer.appendChild(stepElement);

            });

            // Display final prediction
            const finalResult = document.createElement("h3");

            finalResult.textContent =
                `Final Prediction: ${predictionData.predicted_species}`;

            pathContainer.appendChild(finalResult);


            console.log("Actual Decision Details:", predictionData.node_details);

            // Highlight nodes and branches
            predictionData.node_details.forEach(detail => {

                // Highlight current decision node
                const currentCard = document.querySelector(
                    `.tree-card[data-node-id="${detail.node_id}"]`
                );

                if (currentCard) {
                    currentCard.classList.add("active-node");
                }

                // Highlight followed branch
                const followedBranch = document.querySelector(
                    `.tree-branch[data-parent-node="${detail.node_id}"][data-direction="${detail.condition}"]`
                );

                if (followedBranch) {
                    followedBranch.classList.add("active-branch");
                }

            });

            // Highlight final leaf node
            const lastDecision = predictionData.node_details[
                predictionData.node_details.length - 1
            ];

            if (lastDecision) {

                const finalLeaf = document.querySelector(
                    `.tree-card[data-node-id="${lastDecision.next_node}"]`
                );

                if (finalLeaf) {
                    finalLeaf.classList.add("active-node");
                }
            }

            console.log(
                "Predicted Species:",
                predictionData.predicted_species
            );
        }


            }

    catch (error) {

        console.error("Tree Loading Error:", error);

        treeContainer.textContent =
            "Unable to load the trained Decision Tree. " +
            "Please check whether the backend is running.";

    }

});
