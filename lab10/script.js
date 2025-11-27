let userScore = 0;
let computerScore = 0;

const userScore_span = document.getElementById('user-score');
const computerScore_span = document.getElementById('computer-score');
const result_p = document.querySelector('.result > p');
const rock_div = document.getElementById('r');
const paper_div = document.getElementById('p');
const scissors_div = document.getElementById('s');
const actionMsg = document.getElementById('action-msg');
const connectBtn = document.getElementById('connectBtn');
const walletAddressP = document.getElementById('walletAddress');

let provider;
let signer;
let contract;

const contractAddress = "0x88925d7Cb8b45139e145C55FEF122D58678db71A";
const contractABI = [
	{
		"inputs": [],
		"stateMutability": "nonpayable",
		"type": "constructor"
	},
	{
		"anonymous": false,
		"inputs": [
			{
				"indexed": true,
				"internalType": "address",
				"name": "player",
				"type": "address"
			},
			{
				"indexed": false,
				"internalType": "uint8",
				"name": "playerChoice",
				"type": "uint8"
			},
			{
				"indexed": false,
				"internalType": "uint8",
				"name": "computerChoice",
				"type": "uint8"
			},
			{
				"indexed": false,
				"internalType": "int8",
				"name": "outcome",
				"type": "int8"
			},
			{
				"indexed": false,
				"internalType": "uint256",
				"name": "amount",
				"type": "uint256"
			}
		],
		"name": "RoundResult",
		"type": "event"
	},
	{
		"stateMutability": "payable",
		"type": "fallback"
	},
	{
		"inputs": [],
		"name": "fund",
		"outputs": [],
		"stateMutability": "payable",
		"type": "function"
	},
	{
		"inputs": [],
		"name": "getBalance",
		"outputs": [
			{
				"internalType": "uint256",
				"name": "",
				"type": "uint256"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [],
		"name": "owner",
		"outputs": [
			{
				"internalType": "address",
				"name": "",
				"type": "address"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "uint8",
				"name": "userChoice",
				"type": "uint8"
			}
		],
		"name": "play",
		"outputs": [],
		"stateMutability": "payable",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "uint256",
				"name": "amount",
				"type": "uint256"
			}
		],
		"name": "withdraw",
		"outputs": [],
		"stateMutability": "nonpayable",
		"type": "function"
	},
	{
		"stateMutability": "payable",
		"type": "receive"
	}
];

async function init() {
    if (!window.ethereum) {
        alert("❌ MetaMask not detected! Please install MetaMask extension.");
        return;
    }

    console.log("🔍 Starting connection process...");
    actionMsg.innerText = "Connecting to MetaMask...";

    try {
        // Детальная диагностика MetaMask
        console.log("📋 window.ethereum exists:", !!window.ethereum);
        console.log("📋 isMetaMask:", window.ethereum.isMetaMask);
        console.log("📋 chainId:", window.ethereum.chainId);
        console.log("📋 selectedAddress:", window.ethereum.selectedAddress);

        // Проверяем текущие аккаунты сначала
        console.log("🔍 Checking current accounts...");
        let currentAccounts = [];
        try {
            currentAccounts = await window.ethereum.request({ method: "eth_accounts" });
            console.log("📝 Current accounts:", currentAccounts);
        } catch (accountsErr) {
            console.error("❌ Failed to get accounts:", accountsErr);
        }

        // Запрашиваем подключение
        console.log("🔑 Requesting account access...");
        const accounts = await window.ethereum.request({ 
            method: "eth_requestAccounts" 
        });

        console.log("📝 Received accounts:", accounts);

        if (!accounts || accounts.length === 0) {
            throw new Error("No accounts returned from MetaMask");
        }

        console.log("✅ Using account:", accounts[0]);

        // Создаем подключения
        const provider = new ethers.providers.Web3Provider(window.ethereum);
        const signer = provider.getSigner(accounts[0]);
        contract = new ethers.Contract(contractAddress, contractABI, signer);

        // Проверяем что контракт создался
        console.log("📄 Contract address:", await contract.address);
        console.log("🔗 Signer address:", await signer.getAddress());

        // Обновляем UI
        walletAddressP.innerText = `Connected: ${accounts[0].substring(0,6)}...${accounts[0].substring(38)}`;
        actionMsg.innerText = "✅ Wallet connected! Choose your move.";
        connectBtn.style.display = 'none';

        console.log("🎉 Connection successful!");

    } catch (err) {
        console.error("❌ Full error object:", err);
        console.error("❌ Error code:", err.code);
        console.error("❌ Error message:", err.message);
        console.error("❌ Error data:", err.data);
        
        let errorMessage = "";
        
        if (err.code === 4001) {
            errorMessage = "You rejected the connection in MetaMask. Please try again.";
        } else if (err.code === -32002) {
            errorMessage = "MetaMask is already processing a request. Please check MetaMask.";
        } else if (err.code === -32603) {
            errorMessage = `MetaMask error: ${err.message}

🔧 Try this:
1. Click the MetaMask icon in your browser
2. Make sure MetaMask is unlocked (enter password)  
3. Make sure you have at least one account created
4. Try refreshing the page`;
        } else {
            errorMessage = `Connection failed: ${err.message || 'Unknown error'}
Code: ${err.code || 'No code'}`;
        }
        
        console.error("❌ Final error message:", errorMessage);
        alert(`❌ ${errorMessage}`);
        actionMsg.innerText = "Connection failed. Please try again.";
    }
}

// Убираем автозапуск при загрузке страницы
// window.addEventListener("load", init);

// Проверяем состояние MetaMask при загрузке
window.addEventListener("load", async () => {
    if (window.ethereum) {
        console.log("✅ MetaMask detected");
        actionMsg.innerText = "MetaMask detected! Click 'Connect Wallet' to start.";
    } else {
        console.log("❌ MetaMask not found");
        actionMsg.innerText = "Please install MetaMask extension first.";
    }
});

// Кнопка подключения
connectBtn.addEventListener("click", init);

// Конвертация буквы в слово
function convertToWord(letter) {
    if (letter === 'r') return "Rock";
    if (letter === 'p') return "Paper";
    return "Scissors";
}

// Обновление счета
function updateScore(resultText) {
    userScore_span.innerText = userScore;
    computerScore_span.innerText = computerScore;
    result_p.innerText = resultText;
}

// Преобразование выбора пользователя в число для контракта
function userChoiceToNumber(choice) {
    switch (choice) {
        case 'r': return 0;
        case 'p': return 1;
        case 's': return 2;
        default: return 0;
    }
}

// Основная функция игры
async function game(userChoice) {
    if (!contract) {
        alert("Connect your wallet first!");
        return;
    }

    const betInput = document.getElementById("betAmount").value;
    if (!betInput || Number(betInput) <= 0) {
        alert("Enter a valid bet amount!");
        return;
    }

    const bet = ethers.utils.parseEther(betInput);

    try {
        result_p.innerText = "Waiting for transaction...";
        const tx = await contract.play(userChoiceToNumber(userChoice), { value: bet });
        await tx.wait();

        result_p.innerText = `Transaction confirmed! You played ${convertToWord(userChoice)}. Check your wallet for result.`;
    } catch (err) {
        console.error(err);
        result_p.innerText = "Transaction failed or rejected.";
    }
}

// Клики по картинкам
rock_div.addEventListener('click', () => game('r'));
paper_div.addEventListener('click', () => game('p'));
scissors_div.addEventListener('click', () => game('s'));